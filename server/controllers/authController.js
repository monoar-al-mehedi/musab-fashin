import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../middleware/auth.js";
import { sendPasswordResetCode } from "../utils/mailer.js";

function normalizeUser(user) {
  const normalized = user.toObject
    ? user.toObject({ getters: true, versionKey: false })
    : { ...user };
  normalized.id = normalized._id || normalized.id;
  delete normalized._id;
  delete normalized.password;
  return normalized;
}

function authPayload(user) {
  return { token: signToken(user), user: normalizeUser(user) };
}

export async function register(req, res) {
  try {
    const { name, username, email, password } = req.body;
    const trimmedName = typeof name === "string" ? name.trim() : "";
    const trimmedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const trimmedUsername =
      typeof username === "string" && username.trim()
        ? username.trim().toLowerCase()
        : "";

    if (!trimmedName || !trimmedEmail || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }

    const existingEmail = await User.findOne({ email: trimmedEmail });
    if (existingEmail) {
      return res.status(409).json({ error: "Email already in use" });
    }

    if (trimmedUsername) {
      const existingUsername = await User.findOne({ username: trimmedUsername });
      if (existingUsername) {
        return res.status(409).json({ error: "Username already in use" });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: trimmedName,
      username: trimmedUsername || undefined,
      email: trimmedEmail,
      password: hashedPassword,
      role: "customer",
    });

    res.status(201).json(authPayload(user));
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ error: "Email or username already in use" });
    }
    res.status(500).json({ error: "Registration failed" });
  }
}

export async function login(req, res) {
  try {
    const { email, username, password } = req.body;
    if (!password || (!email && !username)) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const identifier = String(email || username).trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: identifier }, { username: identifier }],
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    res.json(authPayload(user));
  } catch {
    res.status(500).json({ error: "Login failed" });
  }
}

export async function getMe(req, res) {
  res.json({ user: normalizeUser(req.user) });
}

export async function updateMe(req, res) {
  try {
    const allowed = ["name", "phone", "address", "avatar"];
    const updates = {};
    allowed.forEach((field) => {
      if (typeof req.body[field] === "string") {
        updates[field] = req.body[field].trim();
      }
    });

    if (req.body.password) {
      if (String(req.body.password).length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters" });
      }
      updates.password = await bcrypt.hash(req.body.password, 10);
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      select: "-password",
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ user: normalizeUser(user) });
  } catch {
    res.status(500).json({ error: "Failed to update profile" });
  }
}

export async function forgotPassword(req, res) {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address" });
    }

    const user = await User.findOne({ email });
    const generic = {
      success: true,
      message: "If this email is registered, a verification code has been sent.",
    };

    if (!user) {
      return res.json(generic);
    }

    const recentlySent =
      user.resetCodeSentAt && Date.now() - new Date(user.resetCodeSentAt).getTime() < 60 * 1000;
    if (recentlySent) {
      return res.status(429).json({
        error: "Please wait a minute before requesting another code.",
      });
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    user.resetCodeHash = await bcrypt.hash(code, 10);
    user.resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    try {
      await sendPasswordResetCode(email, code);
    } catch (error) {
      console.error("Forgot password email failed:", error.message);
      user.resetCodeSentAt = undefined;
      await user.save();
      const authFailed = /535|Invalid login|BadCredentials|EAUTH/i.test(error.message || "");
      return res.status(500).json({
        error: authFailed
          ? "Gmail login failed. Create the App Password while logged into the sender Gmail, then update SMTP_PASS."
          : "Failed to send verification code. Please try again.",
      });
    }

    user.resetCodeSentAt = new Date();
    await user.save();
    res.json(generic);
  } catch (error) {
    console.error("Forgot password failed:", error.message);
    res.status(500).json({
      error: "Failed to send verification code. Please try again.",
    });
  }
}

export async function resetPassword(req, res) {
  try {
    const email = typeof req.body.email === "string" ? req.body.email.trim().toLowerCase() : "";
    const code = typeof req.body.code === "string" ? req.body.code.trim() : "";
    const password = req.body.password;

    if (!email || !code || !password) {
      return res.status(400).json({ error: "Email, code, and new password are required" });
    }

    if (!/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: "Enter the 6-digit verification code" });
    }

    if (String(password).length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters" });
    }

    const user = await User.findOne({ email });
    if (!user?.resetCodeHash || !user.resetCodeExpires) {
      return res.status(400).json({ error: "Invalid or expired verification code" });
    }

    if (user.resetCodeExpires.getTime() < Date.now()) {
      return res.status(400).json({ error: "Verification code has expired. Request a new one." });
    }

    const valid = await bcrypt.compare(code, user.resetCodeHash);
    if (!valid) {
      return res.status(400).json({ error: "Invalid or expired verification code" });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetCodeHash = "";
    user.resetCodeExpires = undefined;
    user.resetCodeSentAt = undefined;
    await user.save();

    res.json({ success: true, message: "Password updated. You can now log in." });
  } catch {
    res.status(500).json({ error: "Failed to reset password" });
  }
}
