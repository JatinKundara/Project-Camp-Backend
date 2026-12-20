import { body } from "express-validator";

const registerUserValidator = () => {
  return [
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is Required")
      .toLowerCase()
      .withMessage("Username must be in lowercase")
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characterss"),

    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is Required")
      .isEmail()
      .withMessage("Email is Invalid"),

    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is Required")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characterss"),

    body("fullName")
      .optional()
      .trim()
  ]
}

const loginUserValidator = () => {
  return [
    body("email")
      .optional()
      .isEmail()
      .withMessage("Invalid email"),

    body("username")
      .optional(),

    body("password")
      .notEmpty()
      .withMessage("Password is Required")
  ]
}

const forgotPasswordRequestValidator = () => {
  return [
    body("email")
      .notEmpty()
      .withMessage("Email is Required")
      .isEmail()
      .withMessage("Invalid email"),
  ]
}

const resetForgotPasswordValidator = () => {
  return [
    body("newPassword")
      .notEmpty()
      .withMessage("New Password is Required")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
  ]
}

const changeCurrentPasswordValidator = () => {
  return [
    body("oldPassword")
    .notEmpty()
    .withMessage("Old password is required"),

    body("newPassword")
      .notEmpty()
      .withMessage("New Password is Required")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
  ]
}

export {
  registerUserValidator,
  loginUserValidator,
  forgotPasswordRequestValidator,
  resetForgotPasswordValidator,
  changeCurrentPasswordValidator
};