import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_USER_SECRET } from "../../../config/config.service.js";
import { successResponse } from "../../Utils/response/success.response.js";
import {
  deleteOne,
  findAndUpdateOne,
  findById,
  findByIdAndUpdateOne,
  updateOne,
} from "../../DB/database.repository.js";
import UserModel from "../../DB/Models/user.model.js";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "../../Utils/response/error.response.js";
import { decrypt } from "../../Utils/security/encryption.security.js";
import {
  compareHash,
  generateHash,
} from "../../Utils/security/hash.security.js";
import { HashEnum } from "../../Utils/enums/security.enum.js";
import { RoleEnum } from "../../Utils/enums/user.enum.js";

export const getProfile = async (req, res) => {
  const { user } = req;
  if (user.phone) user.phone = decrypt(user.phone);
  successResponse({ res, statusCode: 200, data: { user } });
};

export const updateProfilePic = async (req, res) => {
  const user = await findByIdAndUpdateOne({
    model: UserModel,
    id: req.user._id,
    update: { coverPictures: req.files?.map((file) => file.finalPath) },
  });
  successResponse({ res, statusCode: 200, data: { user }, message: "Done" });
};

export const updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  isvalidOldPassword = await compareHash({
    plaintext: oldPassword,
    ciphertext: req.user.password,
    algorithm: HashEnum.Argon2,
  });

  if (!isvalidOldPassword) throw BadRequestException("Invalid Credentials");

  const hashedPassword = await generateHash({
    plaintext: newPassword,
    algorithm: HashEnum.Argon2,
  });
  await updateOne({
    model: UserModel,
    filter: { _id: req.user._id },
    update: { password: hashedPassword },
  });

  successResponse({ res, message: "Password Updated Successfully" });
};

export const freezeAccount = async (req, res) => {
  const { userId } = req.params;

  const targetUserId = userId || req.user._id;

  if (
    targetUserId.toString() !== req.user._id.toString() &&
    req.user.role !== RoleEnum.Admin
  )
    throw ForbiddenException("you are not authorized to freeze this account");

  const updatedUser = await findAndUpdateOne({
    model: UserModel,
    filter: { _id: targetUserId, freezedAt: { $exists: false } },
    update: {
      freezedBy: req.user._id,
      freezedByRole: req.user.role,
      freezedAt: new Date(),
      $unset: { restoredBy: true, restoredAt: true },
    },
  });
  if (!updatedUser)
    throw NotFoundException("user not found or account is already frozen");

  successResponse({
    res,
    message: "frozen Successfully",
    statusCode: 200,
    data: { updatedUser },
  });
};

export const restoreAccount = async (req, res) => {
  const { userId } = req.params;

  const targetUserId = userId || req.user._id;

  const user = await findById({ model: UserModel, id: targetUserId });

  if (!user || user.freezedAt)
    throw NotFoundException("user not found or account is not frozen");

  if (user.freezedByRole === RoleEnum.Admin) {
    if (req.user.role !== RoleEnum.Admin)
      throw ForbiddenException(
        "this account was frozen by an admin. only admin can restore it ",
      );
  } else {
    if (
      targetUserId.toString() !== req.user._id.toString() &&
      req.user.role !== RoleEnum.Admin
    )
      throw ForbiddenException(
        "you are not authorized to restore this account",
      );
  }

  const updateUSer = await findAndUpdateOne({
    model: UserModel,
    filter: { _id: targetUserId },
    update: {
      restoredAt: new Date(),
      restoredBy: req.user._id,
      $unset: { freezedAt: true, freezedBy: true },
    },
  });

  successResponse({
    res,
    message: "restored Successfully",
    statusCode: 200,
    data: { updatedUser },
  });
};

export const hardDelete = async (req, res) => {
  const { userId } = req.params;

  const results = await deleteOne({
    model: UserModel,
    filter: { _id: userId },
  });

  if (!results.deleteCount) throw NotFoundException("user not found");

  successResponse({
    res,
    message: "user deleted Successfully",
    statusCode: 200,
  });
};
