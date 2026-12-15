import { HydratedDocument, model, Schema, Types } from "mongoose";

export type UserRole = "guest" | "host";
export interface User {
  firstName: string;
  lastName?: string;
  email: string;
  password: string;
  userType: UserRole;
  favourites: Types.ObjectId[];
}
export type UserDocument = HydratedDocument<User>;

const userSchema = new Schema<User>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    userType: { type: String, enum: ["guest", "host"], default: "guest" },
    favourites: [{ type: Schema.Types.ObjectId, ref: "Home" }],
  },
  { timestamps: true },
);

export default model<User>("User", userSchema);
