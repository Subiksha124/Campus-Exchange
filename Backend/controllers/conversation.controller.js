import createError from "../utils/createError.js";
import Conversation from "../models/conversation.model.js";

export const createConversation = async (req, res, next) => {
  try {
    const toId = req.body.to;
    if (!toId) return next(createError(400, "Recipient ID is required!"));
    if (toId === req.userId) return next(createError(400, "You cannot start a conversation with yourself!"));

    // Canonical conversation ID independent of order of IDs to avoid duplicates
    const sortedIds = [req.userId, toId].sort();
    const convId = sortedIds[0] + "_" + sortedIds[1];

    // Check if conversation already exists
    const existing = await Conversation.findOne({
      $or: [
        { id: convId },
        { id: req.userId + toId },
        { id: toId + req.userId }
      ]
    });

    if (existing) {
      return res.status(200).json(existing);
    }

    const newConversation = new Conversation({
      id: convId,
      sellerId: req.isSeller ? req.userId : toId,
      buyerId: req.isSeller ? toId : req.userId,
      readBySeller: true,
      readByBuyer: false,
    });

    const savedConversation = await newConversation.save();
    res.status(201).json(savedConversation);
  } catch (err) {
    next(err);
  }
};

export const updateConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOne({ id: req.params.id });
    if (!conversation) return next(createError(404, "Conversation not found!"));

    // Authorization: User must be a participant
    if (conversation.sellerId !== req.userId && conversation.buyerId !== req.userId) {
      return next(createError(403, "You are not authorized to update this conversation!"));
    }

    const isUserSeller = conversation.sellerId === req.userId;
    conversation.readBySeller = isUserSeller ? true : conversation.readBySeller;
    conversation.readByBuyer = !isUserSeller ? true : conversation.readByBuyer;

    await conversation.save();
    res.status(200).json(conversation);
  } catch (err) {
    next(err);
  }
};

export const getSingleConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOne({ id: req.params.id });
    if (!conversation) return next(createError(404, "Conversation not found!"));

    // Strict privacy: only authorized participants can view
    if (conversation.sellerId !== req.userId && conversation.buyerId !== req.userId) {
      return next(createError(403, "You are not a participant in this conversation!"));
    }

    res.status(200).json(conversation);
  } catch (err) {
    next(err);
  }
};

export const getConversations = async (req, res, next) => {
  try {
    // Return all conversations where current user is either seller or buyer
    const conversations = await Conversation.find({
      $or: [{ sellerId: req.userId }, { buyerId: req.userId }]
    }).sort({ updatedAt: -1 });

    res.status(200).json(conversations);
  } catch (err) {
    next(err);
  }
};