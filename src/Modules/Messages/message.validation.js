import joi from "joi";
import { Types } from "mongoose";

export const sendMessageSchema = {
  body: joi.object({
    content: joi.string().min(1).max(500).required().messages({
      "string.empty": "Message cannot be empty",
      "string.max": "Message cannot exceed 500 character",
    }),
  }),
  params: joi.object({
    receiverId: joi.string().custom((value, helper) => {
      return (
        Types.ObjectId.isValid(value) ||
        helper.message("invalid ObjectId format")
      );
    }),
  }),
};

export const toggleReadSchema = {
  params: joi.object({
    messageId: joi.string().custom((value, helper) => {
      return (
        Types.ObjectId.isValid(value) ||
        helper.message("invalid ObjectId format")
      );
    }),
  }),
};

export const togglefavoriteSchema = {
  params: joi.object({
    messageId: joi.string().custom((value, helper) => {
      return (
        Types.ObjectId.isValid(value) ||
        helper.message("invalid ObjectId format")
      );
    }),
  }),
};
