import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../middleware/auth.js";

function normalizeUser(user) {
  const normalized = user.toObject({ getters: true, versionKey: false });
  normalized.id = normalized._id;
  delete normalized._id;
  delete normalized.password;
  return normalized;
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (user.role !== "admin") {
      return res.status(403).json({ error: "Admin access required" });
    }

    const token = signToken(user);
    res.json({ token, user: normalizeUser(user) });
  } catch {
    res.status(500).json({ error: "Login failed" });
  }
}

export async function getMe(req, res) {
  res.json({ user: normalizeUser(req.user) });
}
