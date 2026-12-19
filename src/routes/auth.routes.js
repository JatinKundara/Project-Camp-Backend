import { Router } from "express";
import { verifyJwt } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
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
} from "../controllers/auth.controller.js";
import {
  registerUserValidator,
  loginUserValidator,
  forgotPasswordRequestValidator,
  resetForgotPasswordValidator,
  changeCurrentPasswordValidator
} from "../validator/index.js";


const router = Router()

router.route("/register").post(registerUserValidator(), validate, registerUser);
router.route("/login").post(loginUserValidator(), validate, loginUser);
router.route("/verify-email/:verificationToken").get(emailVerify);
router.route("/refresh-token").post(refreshAccessToken);
router.route("/forgot-password").post(forgotPasswordRequestValidator(), validate, forgotPasswordRequest);
router.route("/reset-password/:resetToken").post(resetForgotPasswordValidator(), validate, resetForgotPassword);

// Secure Routes
router.route("/logout").post(verifyJwt, logoutUser);
router.route("/current-user").get(verifyJwt, getCurrentUser);
router.route("/resend-email-verification").post(verifyJwt, resendEmailVerification);
router.route("/change-password").post(verifyJwt, changeCurrentPasswordValidator(), validate, changeCurrentPassword);

export default router;