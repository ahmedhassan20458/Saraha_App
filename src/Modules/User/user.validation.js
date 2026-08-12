import joi from "joi";
import { Types } from "mongoose";

export const updatePasswordSchema = {
  body: joi.object({
    oldPassword: joi.string().required(),
    newPassword: joi.string().required(),
    confirmPassword: joi.ref("newPassword"),
  }),
};

export const freezeSchema = {
  params: joi.object({
    userId: joi.string().custom((value, helper) => {
      return (
        Types.ObjectId.isValid(value) ||
        helper.message("invalid ObjectId Format")
      );
    }),
  }),
};

export const restoreSchema = {
  params: joi.object({
    userId: joi.string().custom((value, helper) => {
      return (
        Types.ObjectId.isValid(value) ||
        helper.message("invalid ObjectId Format")
      );
    }),
  }),
};

export const hardDeleteSchema = {
  params: joi.object({
    userId: joi.string().custom((value, helper) => {
      return (
        Types.ObjectId.isValid(value) ||
        helper.message("invalid ObjectId Format")
      );
    }),
  }),
};
