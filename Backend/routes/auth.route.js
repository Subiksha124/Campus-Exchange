import express from "express";
import {
  register,
  login,
  logout,
  verifyOtp,
  resendOtp,
} from "../controllers/auth.controller.js";
import {
  authLimiter,
  otpVerifyLimiter,
  otpResendLimiter,
} from "../middleware/rateLimiter.js";

const router = express.Router();

// Apply authLimiter to registration and login to block brute-force attempts
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

// Apply strict rate limiting on OTP attempts and resends to protect Brevo quota & brute-forcing
router.post("/verify-otp", otpVerifyLimiter, verifyOtp);
router.post("/resend-otp", otpResendLimiter, resendOtp);

// Logout does not require rate limiting
router.post("/logout", logout);

export default router;
