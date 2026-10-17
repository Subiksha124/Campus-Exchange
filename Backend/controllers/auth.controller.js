import User from "../models/user.model.js";
import Otp from "../models/otp.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import createError from "../utils/createError.js";
import { validateUniversityEmail } from "../utils/validateDomain.js";
import { sendVerificationOtpEmail } from "../utils/sendEmail.js";

/**
 * Generates a cryptographically secure 6-digit OTP,
 * stores its bcrypt hash in MongoDB with a 10-minute expiry,
 * and sends it to the student's email using Brevo.
 */
const generateAndSendOtp = async (user) => {
  // Generate 6-digit numeric code securely
  const otp = crypto.randomInt(100000, 1000000).toString();
  const otpHash = await bcrypt.hash(otp, 10);
  const expiryMinutes = 10;
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  // Invalidate any older OTPs for this email address
  await Otp.deleteMany({ email: user.email });

  // Save hashed OTP
  await new Otp({
    email: user.email,
    otpHash,
    expiresAt,
    attempts: 0,
  }).save();

  // Send email via Brevo
  await sendVerificationOtpEmail({
    toEmail: user.email,
    toName: user.username,
    otp,
    expiryMinutes,
  });
};

export const register = async (req, res, next) => {
  try {
    const { username, email, password, isSeller, desc, country, phone, img } = req.body;

    if (!username || !email || !password) {
      return next(createError(400, "Username, university email, and password are required."));
    }

    if (password.length < 6) {
      return next(createError(400, "Password must be at least 6 characters long."));
    }

    // Validate university email domain
    const emailValidation = validateUniversityEmail(email);
    if (!emailValidation.isValid) {
      return next(createError(400, emailValidation.message));
    }
    const normalizedEmail = emailValidation.normalizedEmail;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: username.trim() }],
    });

    if (existingUser) {
      if (existingUser.isVerified) {
        return next(
          createError(409, "An account with this username or university email already exists.")
        );
      }

      // If user exists but is unverified, update details, issue new OTP and resend
      const hash = await bcrypt.hash(password, 10);
      existingUser.username = username.trim();
      existingUser.password = hash;
      if (country) existingUser.country = country;
      if (phone) existingUser.phone = phone;
      if (desc) existingUser.desc = desc;
      if (img) existingUser.img = img;
      if (typeof isSeller === "boolean") existingUser.isSeller = isSeller;

      await generateAndSendOtp(existingUser);
      await existingUser.save();

      return res.status(200).json({
        success: true,
        message:
          "Account registration updated. A new 6-digit verification code has been sent to your university email.",
        email: normalizedEmail,
      });
    }

    // Create new unverified user
    const hash = await bcrypt.hash(password, 10);
    const newUser = new User({
      username: username.trim(),
      email: normalizedEmail,
      password: hash,
      isSeller: !!isSeller,
      desc,
      country,
      phone,
      img,
      isVerified: false,
    });

    // Send OTP first (if Brevo throws a config or API error, user is not created in corrupt state)
    await generateAndSendOtp({ email: normalizedEmail, username: newUser.username });
    await newUser.save();

    res.status(201).json({
      success: true,
      message:
        "Registration successful. A 6-digit verification code has been sent to your university email.",
      email: normalizedEmail,
    });
  } catch (err) {
    next(err);
  }
};

export const verifyOtp = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return next(createError(400, "University email and 6-digit verification code are required."));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const cleanOtp = otp.toString().trim();

    if (!/^\d{6}$/.test(cleanOtp)) {
      return next(createError(400, "Verification code must be exactly 6 digits."));
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return next(createError(404, "User account not found. Please register first."));
    }

    if (user.isVerified) {
      return res.status(200).json({
        success: true,
        message: "Your university email is already verified. You can log in now.",
      });
    }

    // Find active OTP record
    const otpRecord = await Otp.findOne({ email: normalizedEmail }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return next(
        createError(400, "No active verification code found. Please request a new code.")
      );
    }

    // Explicit check for expiry timestamp (do not rely solely on MongoDB TTL cleanup)
    if (new Date() > otpRecord.expiresAt) {
      await Otp.deleteMany({ email: normalizedEmail });
      return next(
        createError(400, "Verification code has expired. Please request a new code.")
      );
    }

    // Check attempts limit (max 5)
    if (otpRecord.attempts >= 5) {
      await Otp.deleteMany({ email: normalizedEmail });
      return next(
        createError(
          429,
          "Too many failed verification attempts. This code has been invalidated. Please request a new code."
        )
      );
    }

    // Compare OTP hash using bcrypt
    const isMatch = await bcrypt.compare(cleanOtp, otpRecord.otpHash);
    if (!isMatch) {
      otpRecord.attempts += 1;
      await otpRecord.save();
      const remainingAttempts = 5 - otpRecord.attempts;
      if (remainingAttempts <= 0) {
        await Otp.deleteMany({ email: normalizedEmail });
        return next(
          createError(
            429,
            "Too many failed verification attempts. This code has been invalidated. Please request a new code."
          )
        );
      }
      return next(
        createError(
          400,
          `Incorrect verification code. ${remainingAttempts} attempt${remainingAttempts === 1 ? "" : "s"} remaining.`
        )
      );
    }

    // Code is valid: Mark user as verified and delete single-use OTP
    user.isVerified = true;
    await user.save();
    await Otp.deleteMany({ email: normalizedEmail });

    res.status(200).json({
      success: true,
      message: "University email successfully verified. You can now log in.",
    });
  } catch (err) {
    next(err);
  }
};

export const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return next(createError(400, "University email is required."));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      // Return neutral message to avoid revealing account non-existence
      return res.status(200).json({
        success: true,
        message: "If an account exists with this email, a verification code has been sent.",
      });
    }

    if (user.isVerified) {
      return next(createError(400, "This email is already verified. Please log in."));
    }

    // Enforce 60-second resend cooldown
    const latestOtp = await Otp.findOne({ email: normalizedEmail }).sort({ createdAt: -1 });
    if (latestOtp) {
      const elapsedSeconds = Math.floor((Date.now() - latestOtp.createdAt.getTime()) / 1000);
      const cooldownSeconds = 60;
      if (elapsedSeconds < cooldownSeconds) {
        const waitTime = cooldownSeconds - elapsedSeconds;
        return next(
          createError(
            429,
            `Please wait ${waitTime} second${waitTime === 1 ? "" : "s"} before requesting a new code.`
          )
        );
      }
    }

    await generateAndSendOtp(user);

    res.status(200).json({
      success: true,
      message: "A new verification code has been sent to your university email.",
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.body.username });

    if (!user) {
      return next(createError(404, "User not found"));
    }

    const isCorrect = bcrypt.compareSync(req.body.password, user.password);
    if (!isCorrect) {
      return next(createError(400, "Wrong username or password"));
    }

    // Prevent unverified accounts from logging in
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        isUnverified: true,
        email: user.email,
        message: "Your university email is not yet verified. Please verify your email before logging in.",
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        isSeller: user.isSeller,
      },
      process.env.JWT_KEY
    );

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      path: "/",
    };

    const { password, ...info } = user._doc;
    res
      .cookie("accessToken", token, cookieOptions)
      .status(200)
      .send(info);
  } catch (err) {
    next(err);
  }
};

export const logout = async (req, res) => {
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  };

  res
    .clearCookie("accessToken", cookieOptions)
    .status(200)
    .send("User has been logged out.");
};