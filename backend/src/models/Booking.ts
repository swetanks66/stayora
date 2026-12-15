import { model, Schema, Types } from "mongoose";

export interface Booking {
  home: Types.ObjectId;
  guest: Types.ObjectId;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  guestNames: string[];
  totalPrice: number;
  status: "confirmed" | "cancelled";
}

const bookingSchema = new Schema<Booking>(
  {
    home: { type: Schema.Types.ObjectId, ref: "Home", required: true },
    guest: { type: Schema.Types.ObjectId, ref: "User", required: true },
    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    guests: { type: Number, required: true, min: 1, max: 16 },
    guestNames: { type: [String], required: true },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
  },
  { timestamps: true },
);

bookingSchema.index({ home: 1, status: 1, checkIn: 1, checkOut: 1 });

export default model<Booking>("Booking", bookingSchema);
