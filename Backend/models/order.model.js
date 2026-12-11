import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    gigId: {
      type: String,
      required: true,
    },
    img: {
      type: String,
      required: false,
    },
    title: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    sellerId: {
      type: String,
      required: true,
      index: true,
    },
    buyerId: {
      type: String,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "in_progress", "completed", "rejected", "cancelled"],
      default: "pending",
      index: true,
    },
    notes: {
      type: String,
      default: "",
    },
    paymentMethod: {
      type: String,
      enum: ["campus_exchange", "cash_on_delivery", "stripe"],
      default: "campus_exchange",
    },
    isCompleted: {
      type: Boolean,
      default: false,
    },
    payment_intent: {
      type: String,
      required: false,
      default: "campus_order",
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ sellerId: 1, buyerId: 1, status: 1 });
export default mongoose.model("Order", orderSchema);
