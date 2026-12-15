import "dotenv/config";
import path from "node:path";
import express, { ErrorRequestHandler } from "express";
import cors from "cors";
import multer from "multer";
import mongoose from "mongoose";
import authRoutes from "./src/routes/authRoutes";
import homeRoutes from "./src/routes/homeRoutes";
import bookingRoutes from "./src/routes/bookingRoutes";
import hostRoutes from "./src/routes/hostRoutes";

const app = express();
const port = Number(process.env.PORT || 5001);
const mongoUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (!mongoUri) throw new Error("MONGODB_URI must be configured");
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error("JWT_SECRET must be configured with at least 32 characters");
}

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "stayora-api", database: mongoose.connection.readyState === 1 });
});
app.use("/api/auth", authRoutes);
app.use("/api/homes", homeRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/host", hostRoutes);

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({ message: "Invalid resource identifier" });
    return;
  }
  if (error instanceof mongoose.Error.ValidationError) {
    res.status(422).json({ message: error.message });
    return;
  }
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    res.status(status).json({ message: error.message });
    return;
  }
  if (error?.code === 11000) {
    res.status(409).json({ message: "An account already exists for this email" });
    return;
  }
  res.status(error.status || 500).json({ message: error.message || "Server error" });
};
app.use(handleError);

async function start(): Promise<void> {
  await mongoose.connect(mongoUri!, {
    maxPoolSize: 10,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 10_000,
  });
  app.listen(port, "0.0.0.0", () => {
    console.log(`Stayora API listening on port ${port}`);
  });
}

start().catch((error: unknown) => {
  console.error("Stayora startup failed:", error);
  process.exitCode = 1;
});
