import rateLimit from "express-rate-limit";

/**
 * 1. Auth Rate Limiter (Login & Registration)
 * Allows up to 10 attempts per 15 minutes per IP address.
 * Protects against automated credential stuffing and brute-force password guessing.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes window
  max: 10, // Limit each IP to 10 requests per windowMs
  standardHeaders: true, // Return standard RateLimit-* headers
  legacyHeaders: false, // Disable X-RateLimit-* headers
  message: {
    status: 429,
    message: "Too many login/registration attempts from this IP. Please try again after 15 minutes.",
  },
});

/**
 * 2. OTP Verification Rate Limiter
 * Allows up to 5 OTP verification attempts per 10 minutes per IP.
 * Prevents automated scripts from brute-forcing 6-digit codes.
 */
export const otpVerifyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes window
  max: 5, // Max 5 verification attempts
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    message: "Too many verification attempts. Please wait 10 minutes before trying again.",
  },
});

/**
 * 3. OTP Resend Rate Limiter
 * Allows a maximum of 3 OTP email resends per hour per IP.
 * Protects against Brevo email quota exhaustion and email inbox spamming.
 */
export const otpResendLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 3, // Max 3 resends per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    message: "You have requested too many verification codes. Please wait 1 hour before requesting another code.",
  },
});
