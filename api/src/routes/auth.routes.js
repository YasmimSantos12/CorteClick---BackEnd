import { Router } from "express";
import { forgotPassword, login, register, resetPassword } from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import {
  forgotPasswordBody,
  loginBody,
  registerBody,
  resetPasswordBody
} from "../schemas/auth.js";

const router = Router();

router.post("/register", validate({ body: registerBody }), register);
router.post("/login", validate({ body: loginBody }), login);
router.post("/forgot-password", validate({ body: forgotPasswordBody }), forgotPassword);
router.post("/reset-password", validate({ body: resetPasswordBody }), resetPassword);

export default router;
