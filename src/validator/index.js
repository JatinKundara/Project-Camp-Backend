import { body } from "express-validator";

const registerUserValidator = () => {
  return [
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is Required")
      .toLowercase()
      .withMessage("Username must be in lowercase")
      .isLength({ min: 3 })
      .withMessage("Username must be at least 3 characters"),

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
      .withMessage("Password must be at least 8 characters"),

    body("fullName")
      .optional()
      .trim()
  ]
}


export { registerUserValidator };