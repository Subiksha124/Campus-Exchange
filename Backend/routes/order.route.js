import express from "express";  
import { verifyToken } from "../middleware/jwt.js";
import {
  getOrders,
  createBooking,
  acceptOrder,
  rejectOrder,
  updateOrderStatus,
  confirm,
  intent,
} from "../controllers/order.controller.js";
import { requireSeller,requireBuyer } from "../middleware/role.js";
const router = express.Router();

router.get("/", verifyToken, getOrders);
router.post("/book/:gigId", verifyToken, createBooking);
router.put("/:id/accept", verifyToken, requireSeller, acceptOrder);
router.put("/:id/reject", verifyToken, requireSeller, rejectOrder);
router.put("/:id/status", verifyToken, requireSeller, updateOrderStatus);
router.post("/create-payment-intent/:id", verifyToken, intent);
router.put("/", verifyToken, confirm);

export default router;