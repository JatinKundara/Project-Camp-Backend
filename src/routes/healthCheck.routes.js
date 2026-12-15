import { Router } from "express";
import { registerUser } from "../controllers/auth.controllers.js";
import { registerUserValidator } from "../validators/index.js";
import { validate } from "../middleware/validate.middleware.js";

const router = Router();

router.route("/register").post(registerUserValidator(), validate, registerUser);

export default router;