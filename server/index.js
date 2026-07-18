import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import connectDB from "./config/db.js";
import homeRoutes from "./routes/home.js";
import productRoutes from "./routes/products.js";
import userRoutes from "./routes/users.js";
import authRoutes from "./routes/auth.js";
import bannerRoutes from "./routes/banners.js";
import homeSliderRoutes from "./routes/homeSliders.js";
import { seedBannersIfMissing } from "./utils/bannerStorage.js";
import { seedHomeSlidersIfMissing } from "./utils/homeSliderStorage.js";
import Product from "./models/Product.js";
import User from "./models/User.js";
import bcrypt from "bcryptjs";

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const productsDataPath = join(__dirname, "./data/products.json");

function loadProductSeedData() {
  const raw = readFileSync(productsDataPath, "utf-8");
  return JSON.parse(raw);
}

function normalizeSeedProducts(seedProducts) {
  return seedProducts.map(({ id, ...product }) => product);
}

async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    const seedProducts = normalizeSeedProducts(loadProductSeedData());
    await Product.create(seedProducts);
    console.log(`Seeded ${seedProducts.length} products into the database.`);
  }
}

async function seedAdminIfMissing() {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@musabfashion.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
  const existing = await User.findOne({ email: adminEmail });
  if (existing) return;

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  await User.create({
    name: "Admin",
    email: adminEmail,
    password: hashedPassword,
    role: "admin",
  });
  console.log(`Seeded admin user: ${adminEmail}`);
}

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use("/uploads", express.static(join(__dirname, "uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", message: "Musab Fashion API is running" });
});

app.get("/api/test", (_req, res) => {
  res.json({ ok: true });
});

app.use("/api/home", homeRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", userRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/home-sliders", homeSliderRoutes);

connectDB()
  .then(() => seedProductsIfEmpty())
  .then(() => seedAdminIfMissing())
  .then(() => seedBannersIfMissing())
  .then(() => seedHomeSlidersIfMissing())
  .then(() => {
    const server = app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });

    server.on("error", (error) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `Port ${PORT} is already in use. Close the other server terminal or free port ${PORT}, then restart.`,
        );
      } else {
        console.error("Server failed to start:", error.message);
      }
      process.exit(1);
    });
  })
  .catch((error) => {
    console.error("Startup failed:", error);
    process.exit(1);
  });
