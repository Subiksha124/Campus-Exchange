import express from "express";
import { deleteUser, getUser, getSellerContact, updateUser } from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/jwt.js";
import { verifyUser } from "../middleware/role.js";

const router = express.Router();
router.get("/:id", getUser);
router.get("/:id/contact", verifyToken, getSellerContact);
router.put("/:id", verifyToken, verifyUser, updateUser);
router.delete("/:id", verifyToken, verifyUser, deleteUser);

export default router;