import mongoose from "mongoose";
import {
  GenderEnum,
  RoleEnum,
  ProviderEnum,
} from "../../Utils/enums/user.enum.js";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, "First name is Mandatory"],
      minlength: 2,
      maxlength: 25,
    },
    lastName: {
      type: String,
      required: [true, "Last name is Mandatory"],
      minlength: 2,
      maxlength: 25,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: function () {
        return this.provider === ProviderEnum.SYSTEM;
      },
    },
    DOB: Date,
    phone: String,
    gender: {
      type: Number,
      enum: Object.values(GenderEnum),
      default: GenderEnum.MALE,
    },
    role: {
      type: Number,
      enum: Object.values(RoleEnum),
      default: RoleEnum.User,
    },
    provider: {
      type: Number,
      enum: Object.values(ProviderEnum),
      default: ProviderEnum.SYSTEM,
    },
    confirmEmail: Date,
    confirmEmailOTP: String,
    forgetPasswordOTP: String,
    profilePic: String,
    coverPictures: [String],
    isActive: Boolean,
    changeCredentialsTime: Date,
    freezedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    freezedAt: Date,
    freezedByRole: {
      type: Number,
      enum: Object.values(RoleEnum),
    },
    restoredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    restoredAt: Date,
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  },
);

userSchema
  .virtual("username")
  .set(function (value) {
    const parts = value.trim().split(/\s+/);
    this.firstName = parts.shift();
    this.lastName = parts.join(" ");
  })
  .get(function () {
    return `${this.firstName} ${this.lastName}`;
  });

const UserModel = mongoose.model("User", userSchema);

export default UserModel;
