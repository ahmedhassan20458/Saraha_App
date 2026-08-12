import {
  GenderEnum,
  ProviderEnum,
  RoleEnum,
} from "../Utils/enums/user.enum.js";
import { Types } from "mongoose";
import { BadRequestException } from "../Utils/response/error.response.js";
import joi from "joi";

export const generalFields = {
  username: joi.string().min(2).max(25).messages({
    "any.required": "username is required",
    "string.min": "username must be at least 2 characters long",
    "string.max": "username must be at most 25 characters long",
  }),

  email: joi.string().email({
    minDomainSegments: 2,
    maxDomainSegments: 3,
    tlds: { allow: ["com", "net", "org"] },
  }),

  password: joi.string().alphanum(),

  confirmPassword: joi.valid(joi.ref("password")),

  phone: joi
    .string()
    .pattern(/^(\+20|02|0)?1[0125][0-9]{8}$/)
    .messages({
      "string.pattern.base": "Invalid phone number format",
    }),

  gender: joi.string().valid(...Object.values(GenderEnum)),
  role: joi.string().valid(...Object.values(RoleEnum)),
  provider: joi.string().valid(...Object.values(ProviderEnum)),
  DOB: joi.string().isoDate(),
  profilePic: joi.string(),
  coverPictures: joi.array().items(joi.string()),
  confirmEmail: joi.string().isoDate(),
  id: joi.string().custom((value, helper) => {
    return (
      Types.ObjectId.isValid(value) || helper.message("invalid objectId format")
    );
  }),
};

export const validation = (schema) => {
  return (req, res, next) => {
    const validationError = [];

    for (const key of Object.keys(schema)) {
      const validationResults = schema[key].validate(req[key], {
        abortEarly: false,
      });

      if (validationResults.error) {
        validationError.push({
          key,
          details: validationResults.error.details,
        });
      }
    }

    if (validationError.length) {
      throw BadRequestException({
        message: "Validation Error",
        extra: validationError,
      });
    }

    return next();
  };
};
