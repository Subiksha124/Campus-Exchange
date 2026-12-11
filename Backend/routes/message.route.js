import express from "express";
import {
  createMessage,
  getMessages,
} from "../controllers/message.controller.js";
import {requireConversationParticipant} from "../middleware/role.js";
import { verifyToken } from "../middleware/jwt.js";

const router = express.Router();

router.post("/", verifyToken, requireConversationParticipant, createMessage);
router.get("/:id", verifyToken, requireConversationParticipant, getMessages);

export default router;