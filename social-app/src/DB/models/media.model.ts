import mongoose, { Schema, Document } from "mongoose";

export interface IMedia extends Document {
  userId: mongoose.Types.ObjectId;
  key: string;
  originalName: string;
  mimeType: string;
  size: number;
  folder: string;
  url: string;

  createdAt: Date;   
  updatedAt: Date;   
}

const mediaSchema = new Schema<IMedia>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    key: {
      type: String,
      required: true,
      unique: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    size: {
      type: Number,
      required: true,
    },
    folder: {
      type: String,
      default: "uploads",
    },
    url: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model<IMedia>("Media", mediaSchema);