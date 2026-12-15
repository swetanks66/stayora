import { Router } from "express";
import Booking from "../models/Booking";
import Home from "../models/Home";
import { auth, role } from "../middleware/auth";

const router = Router();
router.use(auth, role("guest"));

router.get("/", async (req, res, next) => {
  try {
    const bookings = await Booking.find({ guest: req.user!.id, status: "confirmed" })
      .populate("home")
      .sort({ checkIn: 1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { homeId, checkIn, checkOut, guests, guestNames } = req.body;
    const isDate = (value: unknown): value is string =>
      typeof value === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) &&
      new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value;
    const start = isDate(checkIn) ? new Date(`${checkIn}T00:00:00.000Z`) : new Date(Number.NaN);
    const end = isDate(checkOut) ? new Date(`${checkOut}T00:00:00.000Z`) : new Date(Number.NaN);
    const count = Number(guests);
    const names = Array.isArray(guestNames)
      ? guestNames.map((name: unknown) => (typeof name === "string" ? name.trim() : ""))
      : [];
    const nights = Math.ceil((end.getTime() - start.getTime()) / 86_400_000);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    if (
      typeof homeId !== "string" ||
      !isDate(checkIn) ||
      !isDate(checkOut) ||
      start < today ||
      nights < 1 ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 16 ||
      names.length !== count ||
      names.some((name: string) => !name)
    ) {
      res.status(422).json({ message: "Provide valid dates and one full name for every guest" });
      return;
    }
    const home = await Home.findById(homeId);
    if (!home) {
      res.status(404).json({ message: "Stay not found" });
      return;
    }
    const conflict = await Booking.exists({
      home: home._id,
      status: "confirmed",
      checkIn: { $lt: end },
      checkOut: { $gt: start },
    });
    if (conflict) {
      res.status(409).json({ message: "Those dates are already booked" });
      return;
    }
    const booking = await Booking.create({
      home: home._id,
      guest: req.user!.id,
      checkIn: start,
      checkOut: end,
      guests: count,
      guestNames: names,
      totalPrice: nights * home.price,
    });
    res.status(201).json(await booking.populate("home"));
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, guest: req.user!.id, status: "confirmed" },
      { status: "cancelled" },
    );
    if (!booking) {
      res.status(404).json({ message: "Confirmed booking not found" });
      return;
    }
    res.json({ cancelled: true });
  } catch (error) {
    next(error);
  }
});

export default router;
