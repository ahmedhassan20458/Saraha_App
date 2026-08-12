import crypto from "node:crypto";
import { ENC_KEY } from "../../../config/config.service.js";

const IV_length = 16;
const ENCRYPTION_SECRET_KEY = Buffer.from(ENC_KEY);

export const encrypt = (text) => {
  const iv = crypto.randomBytes(IV_length);
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    ENCRYPTION_SECRET_KEY,
    iv,
  );
  let encryptedData = cipher.update(text, "utf-8", "hex");
  encryptedData += cipher.final("hex");
  return `${iv.toString("hex")}:${encryptedData}`;
};

export const decrypt = (encryptedData) => {
  const [iv, encrtptedText] = encryptedData.split(":");
  const binaryLikeIv = Buffer.from(iv, "hex");
  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    ENCRYPTION_SECRET_KEY,
    binaryLikeIv,
  );
  let decryptedData = decipher.update(encrtptedText, "hex", "utf-8");
  decryptedData += decipher.final("utf-8");
  return decryptedData;
};
