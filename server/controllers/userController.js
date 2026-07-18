import User from "../models/User.js";
import bcrypt from "bcryptjs";

function normalizeUser(user) {
  const normalized = user.toObject({ getters: true, versionKey: false });
  normalized.id = normalized._id;
  delete normalized._id;
  delete normalized.password;
  return normalized;
}

export async function createUser(req, res) {
  try {
    const { name, email, avatar, password, phone, address } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      avatar,
      password: hashedPassword,
      phone,
      address,
    });

    res.status(201).json({ user: normalizeUser(user) });
  } catch (error) {
    res.status(500).json({ error: "Failed to create user" });
  }
}

export async function getUsers(req, res) {
  try {
    const users = await User.find({}, "-password");
    const normalized = users.map((user) => normalizeUser(user));
    res.json(normalized);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
}

export async function getUserById(req, res) {
  try {
    const user = await User.findById(req.params.id, "-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(normalizeUser(user));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch user" });
  }
}

export async function updateUser(req, res) {
  try {
    const updates = { ...req.body };
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      select: "-password",
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(normalizeUser(user));
  } catch (error) {
    res.status(500).json({ error: "Failed to update user" });
  }
}

export async function deleteUser(req, res) {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete user" });
  }
}
