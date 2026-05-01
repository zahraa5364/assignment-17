import mongoose, { Schema } from "mongoose";
import { hashPassword } from "../../common/utils/hash";

export interface IUser {
  username: string;
  email: string;
  password: string;
  phone?: string;
  address?: string;
  age?: number;
  gender?: "male" | "female";
  isConfirmed: boolean;
  role: "user" | "admin";
}

const userSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    phone: String,
    address: String,
    age: Number,
    gender: {
      type: String,
      enum: ["male", "female"],
    },
    isConfirmed: {
      type: Boolean,
      default: false,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", function (next) {
  if (this.isModified("password")) {
    this.password = hashPassword(this.password);
  }
});

userSchema.post("save", function (doc) {
  console.log(`[User Created/Updated] ID: ${doc._id} | Email: ${doc.email}`);
});


userSchema.post("findOneAndUpdate", function (doc) {
  if (doc) {
    console.log(`[User Updated via findOneAndUpdate] ID: ${doc._id}`);
  }
});

export default mongoose.model<IUser>("User", userSchema);
