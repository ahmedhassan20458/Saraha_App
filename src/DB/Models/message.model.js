import mongoose from "mongoose";

const messagechema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, "content is Mandatory"],
      minlength: [1, "message must be at least 1 characters long"],
      maxlength: [250, "message cannot exceed 500 characters"],
      trim: true,
    },
    receiverId: {
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toObject: { virtuals: true },
    toJSON: { virtuals: true },
  },
);

messagechema.index({ receiverId: 1 });

const MessageModel = mongoose.model("Message", messagechema);

export default MessageModel;
