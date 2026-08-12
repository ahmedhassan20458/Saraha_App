import {
  create,
  findAndUpdateOne,
  findOne,
  updateOne,
} from "../../DB/database.repository.js";
import UserModel from "../../DB/Models/user.model.js";
import { HashEnum } from "../../Utils/enums/security.enum.js";
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from "../../Utils/response/error.response.js";
import {
  decrypt,
  encrypt,
} from "./../../Utils/security/encryption.security.js";
import { successResponse } from "../../Utils/response/success.response.js";
import {
  compareHash,
  generateHash,
} from "../../Utils/security/hash.security.js";
import jwt from "jsonwebtoken";
import {
  ACCESS_TOKEN_USER_SECRET,
  ACCESS_TOKEN_USER_EXPIRES_IN,
  CLIENT_ID,
  ACCESS_TOKEN_ADMIN_EXPIRES_IN,
} from "../../../config/config.service.js";
import {
  generateToken,
  getNewLoginCredentials,
} from "../../Utils/tokens/token.js";
import TokenModel from "../../DB/Models/token.model.js";

import { OAuth2Client } from "google-auth-library";
import {
  GenderEnum,
  LogoutTypeEnum,
  ProviderEnum,
  RoleEnum,
} from "../../Utils/enums/user.enum.js";
import { emailSubject, sendEmail } from "../../Utils/email/email.utils.js";
import { generateOTP } from "../../Utils/generateOTP.utils.js";
import { emailEvents } from "../../Utils/events/email.events.js";
import { model } from "mongoose";
import { revokeTokenKey, set } from "../../DB/redis.service.js";

export const signup = async (req, res) => {
  const { username, email, password, phone } = req.body;

  if (await findOne({ model: UserModel, filter: { email } })) {
    throw ConflictException({ message: "Email already exists" });
  }
  const otp = await generateOTP();
  const OtpHashed = await generateHash({
    plaintext: otp,
    algorithm: HashEnum.Argon2,
  });

  const hashPassword = await generateHash({
    plaintext: password,
    algorithm: HashEnum.Bcrypt,
  });
  const encrypredPhone = encrypt(phone);

  const user = await create({
    model: UserModel,
    data: [
      {
        username,
        email,
        password: hashPassword,
        phone: encrypredPhone,
        confirmEmailOTP: OtpHashed,
      },
    ],
  });
  emailEvents.emit("confirmEmail", { to: email, otp, username });

  successResponse({
    res,
    statusCode: 201,
    message: "User created successfully",
    data: user,
  });
};

export const confirmEmail = async (req, res) => {
  const { email, otp } = req.body;

  const user = await findOne({
    model: UserModel,
    filter: {
      email,
      confirmEmailOTP: { $exists: true },
      confirmEmail: { $exists: false },
    },
  });

  if (!user) {
    throw NotFoundException({ message: "User not found" });
  }

  const isMatch = await compareHash({
    plaintext: otp,
    ciphertext: user.confirmEmailOTP,
    algorithm: HashEnum.Argon2,
  });

  if (!isMatch) {
    throw BadRequestException("Invalid OTP");
  }

  await updateOne({
    model: UserModel,
    filter: { _id: user._id },
    update: {
      confirmEmail: new Date(),
      $unset: {
        confirmEmailOTP: "",
      },
    },
  });

  successResponse({
    res,
    statusCode: 200,
    message: "User confirmed successfully",
  });
};
export const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await findOne({
    model: UserModel,
    filter: { email, confirmEmail: { $exists: true } },
  });

  if (!user) {
    throw NotFoundException({ message: "user not found" });
  }
  const isMatch = await compareHash({
    plaintext: password,
    ciphertext: user.password,
    algorithm: HashEnum.Argon2,
  });
  if (!isMatch) throw BadRequestException("Invalid credntials");

  const tokens = await getNewLoginCredentials(user);

  successResponse({
    res,
    statusCode: 200,
    message: "User logged in successfully",
    data: { tokens },
  });
};

export const refreshToken = async (req, res) => {
  const tokens = await getNewLoginCredentials(req.user);

  successResponse({
    res,
    statusCode: 200,
    data: { accessToken: tokens.accessToken },
    message: "Done",
  });
};

async function verifyGoogleAccount({ idToken }) {
  const client = new OAuth2Client();

  const ticket = await client.verifyIdToken({
    idToken: idToken,
    audience: CLIENT_ID,
  });
  const payload = ticket.getPayload();
  return payload;
}

export const loginWithGoogle = async (req, res) => {
  const { idToken } = req.body;

  const { email, email_verified, given_name, family_name, picture } =
    await verifyGoogleAccount({ idToken });

  if (!email_verified) {
    throw BadRequestException("Email not verified");
  }

  const user = await findOne({
    model: UserModel,
    filter: { email },
  });

  if (user) {
    if (user.provider !== ProviderEnum.GOOGLE) {
      throw ConflictException({
        message: "This email is registered with another login method.",
      });
    }

    const credentials = await getNewLoginCredentials(user);

    return successResponse({
      res,
      message: "Login Successfully",
      data: { credentials },
      statusCode: 200,
    });
  }

  const newUser = await create({
    model: UserModel,
    data: {
      firstName: given_name,
      lastName: family_name,
      email,
      profilePic: picture,
      provider: ProviderEnum.GOOGLE,
    },
  });

  const credentials = await getNewLoginCredentials(newUser);

  return successResponse({
    res,
    message: "Login Successfully",
    data: { credentials },
    statusCode: 201,
  });
};

export const logout = async (req, res) => {
  const { flag } = req.body;
  let status = 200;
  switch (flag) {
    case LogoutTypeEnum.logout:
      await create({
        model: TokenModel,
        data: [
          {
            jti: req.decoded.jti,
            userId: req.user._id,
            expiresIn: Date.now() - req.decoded.exp,
          },
        ],
      });
      status = 201;
    case LogoutTypeEnum.logoutFromAll:
      await updateOne({
        model: UserModel,
        filter: { _id: req.user._id },
        update: { changeCredentialsTime: Date.now() },
      });
      status = 200;
  }
  return successResponse({
    res,
    message: "Logout Successfully",

    statusCode: status,
  });
};

export const forgetPassword = async (req, res) => {
  const { email } = req.body;

  const otp = generateOTP();
  const hashedotp = await generateHash({
    plaintext: otp,
    algorithm: HashEnum.Argon2,
  });
  const user = await findAndUpdateOne({
    model: UserModel,
    filter: {
      email,
      confirmEmail: { $exists: true },
      provider: ProviderEnum.SYSTEM,
    },
    update: {
      forgetPasswordOTP: hashedotp,
    },
  });
  if (!user) throw NotFoundException("User not Found");

  emailEvents.emit("forgetPassword", {
    to: email,
    username: user.firstName,
    otp,
  });

  successResponse({
    res,
    message: "Check your Email",
  });
};

export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const user = await findOne({
    model: UserModel,
    filter: {
      email,
      provider: ProviderEnum.SYSTEM,
      confirmEmail: { $exists: true },
      forgetPasswordOTP: { $exists: true },
    },
  });
  if (!user) throw NotFoundException("User Not Found");

  const isvalidOtp = await compareHash({
    plaintext: otp,
    ciphertext: user.forgetPasswordOTP,
    algorithm: HashEnum.Argon2,
  });
  if (!isvalidOtp) throw BadRequestException("Invalid otp");

  const hashedNewPassword = await generateHash({
    plaintext: newPassword,
    algorithm: HashEnum.Argon2,
  });

  await updateOne({
    model: UserModel,
    filter: { email },
    update: {
      password: hashedNewPassword,
      $unset: { forgetPasswordOTP: true },
    },
  });

  successResponse({
    res,
    message: "Password Rest Successfully",
  });
};

export const logoutWithRedis = async (req, res) => {
  await set({
    key: revokeTokenKey({ userId: req.user._id, jti: req.decoded.jti }),
    value: req.decoded.jti,
    ttl: req.decoded.iat + ACCESS_TOKEN_ADMIN_EXPIRES_IN,
  });

  successResponse({
    res,
    message: "Logout Successfully",
    statusCode: 200,
  });
};
