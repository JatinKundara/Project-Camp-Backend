import { User } from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { sendEmail, emailVerificationMailgenContent } from "../utils/mail.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";

const generateAccessAndRefreshToken = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken }
  } catch (error) {
    console.error(error);
    throw new ApiError(500, "Something went wrong while generating tokens");
  }
}

const registerUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body;

  const existsUser = await User.findOne({ $or: [{ username }, { email }] })
  if (existsUser) {
    throw new ApiError(409, "User with this email or username already register")
  }

  const user = await User.create({ username, email, password });

  const { unHashedToken, hashedToken, tokenExpiresIn } = user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiresIn;
  await user.save({ validateBeforeSave: false });

  const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 4000}`;

  await sendEmail({
    email: user.email,
    subject: "Verify your email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${baseUrl}/api/v1/auth/verify-email/${unHashedToken}`
    ),
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken -emailVerificationToken -emailVerificationExpiry"
  );
  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering the user");
  }

  return res
    .status(201)
    .json(new ApiResponse(201, { user: createdUser }, "User registered successfully."));
})

const loginUser = asyncHandler(async (req, res) => {
  const { email, username, password } = req.body;

  if (!email && !username) {
    throw new ApiError(400, "Username or email is required");
  }

  const user = await User.findOne(email ? { email } : { username });

  if (!user) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

  const loggedInUser = await User.findById(user._id)
    .select("-password -refreshToken -emailVerificationToken -emailVerificationExpiry")

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(200, { user: loggedInUser }, "User logged in successfully"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { user: req.user }, "Current user fetched successfully"));
})

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: {
        refreshToken: ""
      }
    },
    { new: true }
  )

  const options = {
    httpOnly: true,
    secure: true
  }

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged out"))
})

const emailVerify = asyncHandler(async (req, res) => {
  const { verificationToken } = req.params;

  if (!verificationToken) {
    throw new ApiError(400, "Email verification token is missing")
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(verificationToken)
    .digest("hex")

  const user = await User.findOne({
    emailVerificationToken: hashedToken,
    emailVerificationExpiry: { $gt: Date.now() }
  })

  if (!user) {
    throw new ApiError(400, "Email Verification token invalid or Expired.")
  }

  user.emailVerificationToken = undefined;
  user.emailVerificationExpiry = undefined;
  user.isEmailVerified = true
  await user.save({ validateBeforeSave: false })

  return res
    .status(200)
    .json(new ApiResponse(200, { isEmailVerified: true }, "Email verified Successfully."))
})

const resendEmailVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new ApiError(404, "User doesn't exist.");
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, "User email already verified.")
  }

  const { unHashedToken, hashedToken, tokenExpiresIn } = user.generateTemporaryToken();

  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpiry = tokenExpiresIn;

  await user.save({ validateBeforeSave: false })

  const baseUrl = process.env.BASE_URL || `http://localhost:${process.env.PORT || 4000}`;

  await sendEmail({
    email: user.email,
    subject: "Please Verify your Email",
    mailgenContent: emailVerificationMailgenContent(
      user.username,
      `${baseUrl}/api/v1/auth/verify-email/${unHashedToken}`
    )
  })

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Verification Email has been sent."))

})

const refreshAccessToken = asyncHandler(async (req, res) => {
  const inComingRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken

  if (!inComingRefreshToken) {
    throw new ApiError(401, "Unauthorized Request")
  }

  let decodedToken;
  try {
    decodedToken = jwt.verify(inComingRefreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch (error) {
    throw new ApiError(401, "Invalid or Expired Refresh Token")
  }

  const user = await User.findById(decodedToken._id)
  if (!user) {
    throw new ApiError(401, "Invalid or Expired Refresh Token")
  }

  if (inComingRefreshToken !== user.refreshToken) {
    throw new ApiError(401, "Refresh token invalid or already used.")
  }

  const { accessToken, refreshToken } = await generateAccessAndRefreshToken(user._id);

  const options = {
    httpOnly: true,
    secure: true
  }

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(new ApiResponse(200, { accessToken, refreshToken }, "Access token refreshed."))

})

const forgotPasswordRequest = asyncHandler(async (req, res) => {
  // code
})

const resetForgotPassword = asyncHandler(async (req, res) => {
  // code
})

const changeCurrentPassword = asyncHandler(async (req, res) => {
  // code
})


export {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser,
  emailVerify,
  resendEmailVerification,
  refreshAccessToken,
  forgotPasswordRequest,
  resetForgotPassword,
  changeCurrentPassword
};