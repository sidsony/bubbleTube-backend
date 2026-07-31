import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import jwt from "jsonwebtoken";
import { User } from '../model/user.model.js';


// Method to check is already logged in or not. If logged in then it will return the user data.
export const verifyJWT = asyncHandler(async (req, _, next) => {

    try {

        const token = req.cookies.accessToken || req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            throw new ApiError(401, "Access Denied. No token provided.");
        }

        const decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

        const user = await User.findById(decodedToken?._id).select("-password -refreshToken").then((user) => {
            if (!user) {
                throw new ApiError(401, "Access Denied. Invalid token.");
            }
            req.user = user;
            next();
        })
    }
    catch (error) { 
        throw new ApiError(401, "Access Denied. Invalid token.");
    }

});