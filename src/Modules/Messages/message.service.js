import MessageModel from "../../DB/Models/message.model.js";
import { NotFoundException } from "../../Utils/response/error.response.js";
import { successResponse } from "../../Utils/response/success.response.js";
import { create, findById, findOne } from "./../../DB/database.repository.js";
import UserModel from "./../../DB/Models/user.model.js";

export const sendMessage = async (req, res) => {
  const { receiverId } = req.params;
  const { content } = req.body;

  const receiver = await findOne({
    model: UserModel,
    filter: {
      _id: receiverId,
      freezedAt: { $exists: false },
    },
  });
  if (!receiver)
    throw NotFoundException("Receiver not found or account is freezed");

  const message = await create({
    model: MessageModel,
    data: [
      {
        content,
        receiverId,
      },
    ],
  });
  successResponse({
    res,
    message: "Message Sent Successfully",
    statusCode: 201,
    data: { message },
  });
};

export const getMessages = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const receiverId = req.user._id;
  const skip = (page - 1) * limit;

  const [messages, totalMessage] = await Promise.all([
    MessageModel.find({ receiverId })
      .sort({ createdAt: -1 })
      .skip(Number(skip))
      .limit(Number(limit)),
    MessageModel.countDocuments({ receiverId }),
  ]);

  successResponse({
    res,
    message: "Inbox Retrived Successfully",
    statusCode: 200,
    data: {
      messages,
      pagination: {
        currentPage: Number(page),
        totalpages: Math.ceil(totalMessage / limit),
        totalMessage,
      },
    },
  });
};

export const toggleRead = async (req, res) => {
  const { messageId } = req.params;
  const receiverId = req.user._id;

  const message = await findById({ model: MessageModel, id: messageId });

  if (!message || message.receiverId.toString() !== receiverId.toString())
    throw NotFoundException("Message not found or Unauthorized");

  message.isRead = !message.isRead;
  successResponse({
    res,
    message: `Message Marked as ${message.isRead ? "read" : "unread"}`,
    statusCode: 200,
    data: {
      updatedMessage: message,
    },
  });
};

export const togglefavorite = async (req, res) => {
  const { messageId } = req.params;
  const receiverId = req.user._id;

  const message = await findById({ model: MessageModel, id: messageId });

  if (!message || message.receiverId.toString() !== receiverId.toString())
    throw NotFoundException("Message not found or Unauthorized");

  message.isFavorite = !message.isFavorite;
  successResponse({
    res,
    message: ` ${message.isFavorite ? "Added to favorite" : "unread"}`,
    statusCode: 200,
    data: {
      updatedMessage: message,
    },
  });
};
