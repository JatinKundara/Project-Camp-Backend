import { User } from "../models/user.models.js";
import { ApiResponse } from "../utils/api-response.js";
import { ApiError } from "../utils/api-error.js";
import { asyncHandler } from "../utils/async-handler.js";
import { sendEmail, emailVerificationMailgenContent } from "../utils/mail.js";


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


export { registerUser };