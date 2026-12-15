import { Router } from "express";
import { Types } from "mongoose";
import Home from "../models/Home";
import User from "../models/User";
import { auth } from "../middleware/auth";

const router = Router();
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

router.get("/", async (req, res, next) => {
  try {
    const query = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
    const filter = query
      ? {
          $or: [
            { houseName: { $regex: escapeRegex(query), $options: "i" } },
            { location: { $regex: escapeRegex(query), $options: "i" } },
            { description: { $regex: escapeRegex(query), $options: "i" } },
          ],
        }
      : {};
    res.json(await Home.find(filter).sort({ createdAt: -1 }).limit(100));
  } catch (error) {
    next(error);
  }
});

router.get("/me/favourites", auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user!.id).populate("favourites");
    if (!user) {
      res.status(404).json({ message: "Account not found" });
      return;
    }
    res.json(user.favourites);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/favourite", auth, async (req, res, next) => {
  try {
    if (req.user!.userType !== "guest") {
      res.status(403).json({ message: "Only guests can save stays" });
      return;
    }
    const [user, home] = await Promise.all([
      User.findById(req.user!.id),
      Home.exists({ _id: req.params.id }),
    ]);
    if (!user) {
      res.status(404).json({ message: "Account not found" });
      return;
    }
    if (!home) {
      res.status(404).json({ message: "Stay not found" });
      return;
    }
    if (!user.favourites.some((id) => id.toString() === req.params.id)) {
      user.favourites.push(new Types.ObjectId(req.params.id));
      await user.save();
    }
    res.json({ saved: true });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const home = await Home.findById(req.params.id).populate("host", "firstName lastName");
    if (!home) {
      res.status(404).json({ message: "Stay not found" });
      return;
    }
    res.json(home);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id/favourite", auth, async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user!.id, { $pull: { favourites: req.params.id } });
    res.json({ saved: false });
  } catch (error) {
    next(error);
  }
});

export default router;
