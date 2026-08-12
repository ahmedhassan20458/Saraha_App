import { findById, findOne } from "../DB/database.repository.js";
import TokenModel from "../DB/Models/token.model.js";
import UserModel from "../DB/Models/user.model.js";
import { get, revokeTokenKey } from "../DB/redis.service.js";
import { SignatureEnum, TokenTypeEnum } from "../Utils/enums/user.enum.js";
import {
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from "../Utils/response/error.response.js";
import { getSignature, verifyToken } from "../Utils/tokens/token.js";

export const decodedToken = async ({
  authorization,
  tokenType = TokenTypeEnum.Access,
}) => {
  const [Bearer, token] = authorization.split(" ") || [];

  let signature = await getSignature({
    signatureLevel:
      Bearer === "ADMIN"
        ? SignatureEnum.Admin
        : Bearer === "USER"
          ? SignatureEnum.User
          : new Error("Invalid Signature"),
  });

  const decoded = verifyToken({
    token,
    secretKey:
      tokenType === TokenTypeEnum.Access
        ? signature.accessSignature
        : signature.refreshSignature,
  });

  const isRevoked = await get({
    key: revokeTokenKey({ userId: decoded.id, jti: decoded.jti }),
  });
  if (isRevoked) throw UnauthorizedException({ message: "Token is Revoked" });

  const user = await findById({ model: UserModel, id: decoded.id });
  if (!user) throw NotFoundException("user not found");

  // if (user.changeCredentialsTime?.getTime() || 0 > decoded.iat * 1000)
  //   throw UnauthorizedException({ message: "Token is Expired" });

  return { user, decoded };
};

export const authentication = ({ tokenType = TokenTypeEnum.Access }) => {
  return async (req, res, next) => {
    const { user, decoded } =
      (await decodedToken({
        authorization: req.headers.authorization,
        tokenType,
      })) || {};
    req.user = user;
    req.decoded = decoded;
    return next();
  };
};

export const authorization = ({ accessRoles = [] }) => {
  return async (req, res, next) => {
    try {
      if (!accessRoles.includes(req.user.role)) {
        throw ForbiddenException("Unauthorized Access");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
