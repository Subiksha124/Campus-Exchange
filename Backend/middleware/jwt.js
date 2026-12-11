import jwt from "jsonwebtoken";
import createError from "../utils/createError.js";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.accessToken;

  if (!token) {
    return next(createError(401, "Not authenticated"));
  }

  jwt.verify(token, process.env.JWT_KEY, (err, payload) => {
    if (err) {
      return next(createError(401, "Invalid or expired token"));
    }

    req.userId = payload.id;
    req.isSeller = payload.isSeller;

    next();
  });
};