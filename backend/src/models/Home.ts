import { model, Schema, Types } from "mongoose";

export interface Home {
  host: Types.ObjectId;
  houseName: string;
  price: number;
  location: string;
  rating: number;
  photo?: string;
  description?: string;
}

const homeSchema = new Schema<Home>(
  {
    host: { type: Schema.Types.ObjectId, ref: "User", required: true },
    houseName: { type: String, required: true, trim: true, maxlength: 100 },
    price: { type: Number, required: true, min: 1 },
    location: { type: String, required: true, trim: true, maxlength: 120 },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    photo: { type: String, default: "" },
    description: { type: String, trim: true, maxlength: 3000 },
  },
  { timestamps: true },
);

export default model<Home>("Home", homeSchema);
