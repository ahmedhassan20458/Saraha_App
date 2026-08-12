import joi from "joi";
import { Types } from "mongoose";
import {
  GenderEnum,
  ProviderEnum,
  RoleEnum,
} from "../../Utils/enums/user.enum.js";
import { generalFields } from "../../Middlewares/validation.middleware.js";

export const signupSchema = {
  body: joi.object({
    username: generalFields.username.required(),

    email: generalFields.email.required(),
    password: generalFields.password.required(),
    confirmPassword: joi.ref("password"),
    phone: generalFields.phone,
    geder: joi.string().valid(...Object.values(GenderEnum)),
    role: joi.string().valid(...Object.values(RoleEnum)),
    provider: joi.string().valid(...Object.values(ProviderEnum)),
    DOB: joi.string().isoDate(),
    profilePic: joi.string(),
    coverPictures: joi.array().items(joi.string()),
    confirmEmail: joi.string().isoDate(),
  }),
};

export const loginSchema = {
  body: joi.object({
    email: joi
      .string()
      .email({
        minDomainSegments: 2,
        maxDomainSegments: 10,
        tlds: { allow: ["com", "net", "org"] },
      })
      .required(),
    password: joi.string().required(),
  }),
};

export const confirmEmailSchema = {
  body: joi.object({
    email: joi
      .string()
      .email({
        minDomainSegments: 2,
        maxDomainSegments: 5,
        tlds: { allow: ["com", "net", "org"] },
      })
      .required(),
    otp: joi.string().pattern(/^\d{6}$/),
  }),
};

export const forgetPassworSchema = {
  body: joi.object({
    email: joi
      .string()
      .email({
        minDomainSegments: 2,
        maxDomainSegments: 5,
        tlds: { allow: ["com", "net", "org"] },
      })
      .required(),
  }),
};

export const resetPassworSchema = {
  body: joi.object({
    email: joi
      .string()
      .email({
        minDomainSegments: 2,
        maxDomainSegments: 5,
        tlds: { allow: ["com", "net", "org"] },
      })
      .required(),
    newPassword: joi.string().required(),
    confirmPassword: joi.ref("newPassword"),
    otp: joi.string().pattern(/^\d{6}$/),
  }),
};

// id: joi.string().custom((value, helper) => {
//     return (
//       Types.ObjectId.isValid(value) || helper.message("invalid objectId format")
//     );
//   }),
