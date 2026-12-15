import { Router } from "express";
import multer from "multer";
import path from "node:path";
import Booking from "../models/Booking";
import Home from "../models/Home";
import { auth, role } from "../middleware/auth";

const router = Router();
const upload = multer({
  dest: path.join(process.cwd(), "uploads"),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      callback(Object.assign(new Error("Only image uploads are supported"), { status: 415 }));
      return;
    }
    callback(null, true);
  },
});

router.use(auth, role("host"));

router.get("/homes", async (req, res, next) => {
  try {
    res.json(await Home.find({ host: req.user!.id }).sort({ createdAt: -1 }));
  } catch (error) {
    next(error);
  }
});

router.post("/homes", upload.single("photo"), async (req, res, next) => {
  try {
    const houseName = typeof req.body.houseName === "string" ? req.body.houseName.trim() : "";
    const location = typeof req.body.location === "string" ? req.body.location.trim() : "";
    const price = Number(req.body.price);
    if (!houseName || !location || !Number.isFinite(price) || price < 1) {
      res.status(422).json({ message: "Provide a listing name, location, and valid nightly price" });
      return;
    }
    const home = await Home.create({
      houseName,
      location,
      price,
      description: typeof req.body.description === "string" ? req.body.description : "",
      host: req.user!.id,
      photo: req.file ? `/uploads/${req.file.filename}` : "",
    });
    res.status(201).json(home);
  } catch (error) {
    next(error);
  }
});

router.patch("/homes/:id", async (req, res, next) => {
  try {
    const updates: Record<string, string | number> = {};
    if (typeof req.body.houseName === "string") updates.houseName = req.body.houseName.trim();
    if (typeof req.body.location === "string") updates.location = req.body.location.trim();
    if (typeof req.body.description === "string") updates.description = req.body.description;
    if (req.body.price !== undefined) updates.price = Number(req.body.price);
    const home = await Home.findOneAndUpdate(
      { _id: req.params.id, host: req.user!.id },
      updates,
      { new: true, runValidators: true },
    );
    if (!home) {
      res.status(404).json({ message: "Stay not found" });
      return;
    }
    res.json(home);
  } catch (error) {
    next(error);
  }
});

router.delete("/homes/:id", async (req, res, next) => {
  try {
    const home = await Home.findOne({ _id: req.params.id, host: req.user!.id });
    if (!home) {
      res.status(404).json({ message: "Stay not found" });
      return;
    }
    const hasFutureBookings = await Booking.exists({
      home: home._id,
      status: "confirmed",
      checkOut: { $gt: new Date() },
    });
    if (hasFutureBookings) {
      res.status(409).json({ message: "Cancel or complete upcoming bookings before removing this stay" });
      return;
    }
    await home.deleteOne();
    res.json({ deleted: true });
  } catch (error) {
    next(error);
  }
});

router.get("/bookings", async (req, res, next) => {
  try {
    const homes = await Home.find({ host: req.user!.id }).select("_id");
    const bookings = await Booking.find({
      home: { $in: homes.map((home) => home._id) },
      status: "confirmed",
    })
      .populate("home")
      .populate("guest", "firstName lastName email")
      .sort({ checkIn: 1 });
    res.json(bookings);
  } catch (error) {
    next(error);
  }
});

export default router;
