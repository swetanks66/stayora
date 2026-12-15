import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User, { UserDocument } from "../models/User";

const router = Router();

router.post("/register", async (req, res, next) => {
  try {
    const { firstName, lastName, email, password, userType = "guest" } = req.body;
    if (
      typeof firstName !== "string" ||
      !firstName.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof password !== "string" ||
      !["guest", "host"].includes(userType)
    ) {
      res.status(422).json({ message: "Name, valid email, password, and valid role are required" });
      return;
    }
    if (password.length < 8) {
      res.status(422).json({ message: "Password must be at least 8 characters" });
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      res.status(409).json({ message: "An account already exists for this email" });
      return;
    }
    const user = await User.create({
      firstName: firstName.trim(),
      lastName: typeof lastName === "string" ? lastName.trim() : "",
      email: normalizedEmail,
      userType,
      password: await bcrypt.hash(password, 12),
    });
    res.status(201).json({ token: sign(user), user: safeUser(user) });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ message: "Invalid email or password" });
      return;
    }
    res.json({ token: sign(user), user: safeUser(user) });
  } catch (error) {
    next(error);
  }
});

function sign(user: UserDocument): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters");
  }
  return jwt.sign(
    { id: user._id.toString(), userType: user.userType, email: user.email },
    secret,
    { expiresIn: "7d" },
  );
}

function safeUser(user: UserDocument) {
  return {
    id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    userType: user.userType,
  };
}

export default router;
