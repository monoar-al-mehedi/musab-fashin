import dns from "dns";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), "../.env") });

if (process.env.MONGODB_URI?.includes("mongodb+srv://")) {
  dns.setServers(["8.8.8.8", "8.8.4.4"]);
}

const mongoURI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/musab-fashion";

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return true;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(mongoURI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
        connectTimeoutMS: 8000,
      })
      .then((connection) => connection);
  }

  try {
    cached.conn = await cached.promise;
    console.log("Connected to MongoDB");
    return true;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    console.error("MongoDB connection error:", error.message);
    return false;
  }
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export default connectDB;
