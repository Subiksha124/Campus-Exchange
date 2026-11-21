import createError from "../utils/createError.js";
import Order from "../models/order.model.js";
import Gig from "../models/gig.model.js";
import Stripe from "stripe";

// Create booking request without requiring Stripe credentials
export const createBooking = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.gigId);
    if (!gig) return next(createError(404, "Service not found!"));

    // Prevent user from ordering their own service
    if (gig.userId === req.userId) {
      return next(createError(400, "You cannot book your own service!"));
    }

    const { notes, paymentMethod } = req.body;

    const newOrder = new Order({
      gigId: gig._id,
      img: gig.cover,
      title: gig.title,
      buyerId: req.userId,
      sellerId: gig.userId,
      price: gig.price,
      status: "pending",
      notes: notes || "",
      paymentMethod: paymentMethod || "campus_exchange",
      payment_intent: "campus_order_" + Date.now(),
      isCompleted: false,
    });

    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (err) {
    next(err);
  }
};

// Seller accepts a pending booking request
export const acceptOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return next(createError(404, "Order not found!"));

    // Strict seller authorization
    if (order.sellerId !== req.userId) {
      return next(createError(403, "Only the service provider can accept this booking request!"));
    }

    if (order.status !== "pending") {
      return next(createError(400, `Cannot accept an order with status: ${order.status}`));
    }

    order.status = "accepted";
    await order.save();
    res.status(200).json({ message: "Booking accepted!", order });
  } catch (err) {
    next(err);
  }
};

// Seller rejects a pending booking request
export const rejectOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return next(createError(404, "Order not found!"));

    // Strict seller authorization
    if (order.sellerId !== req.userId) {
      return next(createError(403, "Only the service provider can reject this booking request!"));
    }

    if (order.status !== "pending") {
      return next(createError(400, `Cannot reject an order with status: ${order.status}`));
    }

    order.status = "rejected";
    await order.save();
    res.status(200).json({ message: "Booking rejected.", order });
  } catch (err) {
    next(err);
  }
};

// Mark order as in_progress or completed
export const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return next(createError(404, "Order not found!"));

    const isSeller = order.sellerId === req.userId;
    const isBuyer = order.buyerId === req.userId;

    if (!isSeller && !isBuyer) {
      return next(createError(403, "You are not authorized to update this order!"));
    }

    const { status } = req.body;
    const validTransitions = {
      pending: ["accepted", "rejected", "cancelled"],
      accepted: ["in_progress", "cancelled"],
      in_progress: ["completed", "cancelled"],
    };

    if (!validTransitions[order.status]?.includes(status)) {
      return next(createError(400, `Invalid status transition from '${order.status}' to '${status}'`));
    }

    // Only buyer can cancel; only seller can mark in_progress or accepted
    if (status === "cancelled" && !isBuyer && !isSeller) {
      return next(createError(403, "Not authorized to cancel"));
    }

    order.status = status;
    if (status === "completed") {
      order.isCompleted = true;
      // Increment sales for the gig
      await Gig.findByIdAndUpdate(order.gigId, { $inc: { sales: 1 } });
    }

    await order.save();
    res.status(200).json({ message: `Order updated to ${status}`, order });
  } catch (err) {
    next(err);
  }
};

// Retrieve orders where the authenticated student is either buyer or seller
export const getOrders = async (req, res, next) => {
  try {
    // Only return orders involving the authenticated user
    const orders = await Order.find({
      $or: [{ sellerId: req.userId }, { buyerId: req.userId }],
    }).sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
};

// Legacy Stripe payment intent flow (optional/preserved)
export const intent = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(createError(404, "Service not found!"));

    if (!process.env.STRIPE) {
      return next(createError(500, "Stripe is not configured in this environment."));
    }

    const stripe = new Stripe(process.env.STRIPE);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(gig.price * 100),
      currency: "usd",
      automatic_payment_methods: { enabled: true },
    });

    const newOrder = new Order({
      gigId: gig._id,
      img: gig.cover,
      title: gig.title,
      buyerId: req.userId,
      sellerId: gig.userId,
      price: gig.price,
      status: "pending",
      paymentMethod: "stripe",
      payment_intent: paymentIntent.id,
      isCompleted: false,
    });

    await newOrder.save();

    res.status(200).send({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (err) {
    next(err);
  }
};

export const confirm = async (req, res, next) => {
  try {
    const order = await Order.findOneAndUpdate(
      { payment_intent: req.body.payment_intent },
      { $set: { status: "accepted", isCompleted: true } },
      { new: true }
    );
    if (!order) return next(createError(404, "Order not found!"));
    res.status(200).send("Order has been confirmed.");
  } catch (err) {
    next(err);
  }
};