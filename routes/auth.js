import express from "express";
import { loginLimiter, resetLimiter } from "../utility/middlewares.js";
import {
  login,
  register,
  google,
  logout,
  refreshToken,
  forgotPassword,
  resetPassword,
} from "../controllers/userAuth.js";

const router = express.Router();

router.post("/login", loginLimiter, login);

router.post("/register", register);

router.post("/google", google);

router.post("/logout", logout);

router.post("/refresh-token", refreshToken);

router.post("/forgot-password", resetLimiter, forgotPassword);

router.post("/reset-password", resetLimiter, resetPassword);

export default router;
