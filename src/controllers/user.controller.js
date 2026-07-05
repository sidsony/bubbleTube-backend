import { asyncHandler } from "../utils/asyncHandler.js";

import { User } from "../model/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import {ApiResponse} from "../utils/apiResponse.js";

const registerUser = asyncHandler(async (req, res) => {
  const { username, fullName, email, password } = req.body;
  console.log(username, fullName, email, password);
  if (
    [username, fullName, email, password].some(
      (field) => field === undefined || field.trim() === ""
    )
  ) {
    throw new ApiError(400, "All fields are required");
  }

  const existingUser = await User.findOne({
    $or: [{ email }, { username }],
  });

  if (existingUser) {
    throw new ApiError(409, "User with email or username already exists");
  }

  const avatarLocalPath = req.files?.avatar?.[0]?.path || null;
  const coverImageLocalPath = req.files?.coverImage?.[0]?.path || null;

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  const avatar = await uploadOnCloudinary(avatarLocalPath);
  const coverImage = coverImageLocalPath
    ? await uploadOnCloudinary(coverImageLocalPath)
    : null;

  if (!avatarLocalPath) {
    throw new ApiError(400, "Avatar file is required");
  }

  const user = await User.create({
    username,
    fullName,
    email,
    password,
    avatar: avatar?.secure_url || null,
    cover: coverImage?.secure_url || null,
  });

  const isUserCreated = await user
    .findOne({ _id: user._id })
    .select("-password -refreshToken");

  if (!isUserCreated) {
    throw new ApiError(500, "User registration failed");
  }

  return res.status(201).json(
    new ApiResponse(200, isUserCreated, "User registered successfully")
  );
});

// Log the user registration data

export { registerUser };
