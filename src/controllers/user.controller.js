import { asyncHandler } from "../utils/asyncHandler.js";

import { User } from "../model/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { ApiResponse } from "../utils/apiResponse.js";



// Method to generate access and refresh tokens for a user.
const generateAccessTokenAndRefressToken = async (userId) => {
  try {
    // Implementation for generating access and refresh tokens

    const user = await User.findById(userId);
    const accessToken = user.genrateAccessToken();
    const refreshToken = user.genrateRefreshToken();

    // Save the refresh token in the user's document
    user.refreshToken = refreshToken;

    // Save the user document without validating other fields
    await user.save({ validateBeforeSave: false });
    return {
      accessToken: accessToken,
      refreshToken: refreshToken,
    };
  } catch (error) {
    throw new ApiError(500, "Error generating tokens");
  }
}

// Method to register a new user.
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


// Method to log in a user.
const loginUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  if (!email || !username) {
    throw new ApiError(400, "UserName or Email are required");
  }

  const user = await User.findOne({ $or: [{ email }, { username }] })
    .then(async(user) => {
      if (!user) {
        throw new ApiError(404, "User not found");
      }
      if (user)  {
        const isPasswordValid = await user.isPasswordCorrect(password).then((isPasswordValid) => {
          if (!isPasswordValid) {
            throw new ApiError(401, "Invalid password");
          }
        })
      }

      const { accessToken, refreshToken } = await generateAccessTokenAndRefressToken(user._id)

      const loggedInUser = await User.findById(user._id).select("-password -refreshToken");

      const options = {
        httpOnly: true,
        secure: true,
      };

      return res.status(200).cookie("accessToken", accessToken, options).cookie("refreshToken", refreshToken, options).json(
        new ApiResponse(200, {
          user: LoggedInUser,
          accessToken,
          refreshToken,
        }, "User logged in successfully")
      );
    });

});


// Method to logout user.
const logoutUser = asyncHandler(async (req, res) => {

  await User.findByIdAndUpdate(req.user._id, { $set: { refreshToken: undefined } }, { new: true });

 const options = {
        httpOnly: true,
        secure: true,
      };


      return res.status(200).clearCookie("accessToken",options).clearCookie("refreshToken",options).json(
        new ApiResponse(200, {}, "User logged out successfully")
      )
    

});




// Log the user registration data

export { registerUser,loginUser,logoutUser };
