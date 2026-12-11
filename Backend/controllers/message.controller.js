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
    

    const newMessage = new Message({
      conversationId,
      userId: req.userId,
      desc: desc.trim(),
    });

    const savedMessage = await newMessage.save();

    const conversation=req.conversation;
    // Mark unread for the recipient
        const isUserSeller=req.conversationRole==="seller";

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
    const conversation = req.conversation;

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    res.status(200).json(messages);
  } catch (err) {
    next(err);
  }
};