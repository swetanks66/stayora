import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import type { UserRole } from "../models/User";
import type { SessionClaims } from "../types/session";

const secret = (): string => {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) {
    throw new Error("JWT_SECRET must be configured with at least 32 characters");
  }
  return value;
};

export const auth: RequestHandler = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, "");
  if (!token) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }
  try {
    const claims = jwt.verify(token, secret());
    if (
      typeof claims === "string" ||
      typeof claims.id !== "string" ||
      typeof claims.email !== "string" ||
      (claims.userType !== "guest" && claims.userType !== "host")
    ) {
      res.status(401).json({ message: "Invalid or expired token" });
      return;
    }
    req.user = claims as SessionClaims;
    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const role = (expected: UserRole): RequestHandler => (req, res, next) => {
  if (req.user?.userType !== expected) {
    res.status(403).json({ message: `${expected} access required` });
    return;
  }
  next();
};
