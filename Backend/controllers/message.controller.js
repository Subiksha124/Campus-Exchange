import createError from "../utils/createError.js";
import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";

export const createMessage = async (req, res, next) => {
  try {
    const { conversationId, desc } = req.body;
    if (!conversationId || !desc?.trim()) {
      return next(createError(400, "Conversation ID and message text are required!"));
    }

    // Verify conversation existence and participant authorization
    const conversation = await Conversation.findOne({ id: conversationId });
    if (!conversation) {
      return next(createError(404, "Conversation not found!"));
    }

    if (conversation.sellerId !== req.userId && conversation.buyerId !== req.userId) {
      return next(createError(403, "You are not authorized to send messages in this conversation!"));
    }

    const newMessage = new Message({
      conversationId,
      userId: req.userId,
      desc: desc.trim(),
    });

    const savedMessage = await newMessage.save();

    // Mark unread for the recipient
    const isUserSeller = conversation.sellerId === req.userId;
    conversation.readBySeller = isUserSeller;
    conversation.readByBuyer = !isUserSeller;
    conversation.lastMessage = desc.trim();
    await conversation.save();

    res.status(201).json(savedMessage);
  } catch (err) {
    next(err);
  }
};

export const getMessages = async (req, res, next) => {
  try {
    const conversationId = req.params.id;

    // Verify authorization: User must be a participant
    const conversation = await Conversation.findOne({ id: conversationId });
    if (!conversation) {
      return next(createError(404, "Conversation not found!"));
    }

    if (conversation.sellerId !== req.userId && conversation.buyerId !== req.userId) {
      return next(createError(403, "You are not authorized to read messages from this conversation!"));
    }

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (err) {
    next(err);
  }
};