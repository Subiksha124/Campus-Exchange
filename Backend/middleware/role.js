import  createError  from "../utils/createError.js";
import Conversation from "../models/conversation.model.js";

/**
 * Middleware to ensure the request comes from a seller (req.isSeller === true).
 */
export const requireSeller = (req, res, next) => {
  if (!req.isSeller) {
    return next(createError(403, "Only sellers can perform this action"));
  }
  next();
};

/**
 * Middleware to ensure the request comes from a buyer (req.isSeller === false).
 */
export const requireBuyer = (req, res, next) => {
  if (req.isSeller) {
    return next(createError(403, "Only buyers can perform this action"));
  }
  next();
};

export const requireConversationParticipant= async(req,res,next)=>{
  try{
    const ConversationId=req.body?.conversationId||req.params.id;

    if(!ConversationId){
      return next(createError(400,"Conversation ID is required"));
    }

    const conversation=await Conversation.findOne({
      id:ConversationId,
    })
    if(!conversation){
      return next(createError(404,"Conversation not found"));
    }
  const isSeller = String(conversation.sellerId) === String(req.userId);

  const isBuyer = String(conversation.buyerId) === String(req.userId);
    if(!isSeller && !isBuyer){
      return next(createError(403,"You are not a participant in this conversation"));
    }
    req.conversation=conversation;

    req.conversationRole=isSeller?"seller":"buyer";
    next();

  }
  catch(err){
    next(err);
  }
}

export const verifyUser=(req,res,next)  =>{
  if(req.userId!==req.params.id)
  {
    return next(createError(403,"You can access only your own account"));
  }
  next();
}