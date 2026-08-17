import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import bcrypt from "bcryptjs";
import connectDB, { isDbConnected } from "./config/db.js";
import homeRoutes from "./routes/home.js";
import productRoutes from "./routes/products.js";
import userRoutes from "./routes/users.js";
import authRoutes from "./routes/auth.js";
import bannerRoutes from "./routes/banners.js";
import homeSliderRoutes from "./routes/homeSliders.js";
import orderRoutes from "./routes/orders.js";
import { seedBannersIfMissing } from "./utils/bannerStorage.js";
import { seedHomeSlidersIfMissing } from "./utils/homeSliderStorage.js";
import Product from "./models/Product.js";
import User from "./models/User.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, ".env") });
const productsDataPath = join(__dirname, "./data/products.json");

function loadProductSeedData() {
  const raw = readFileSync(productsDataPath, "utf-8");
  return JSON.parse(raw);
}

function normalizeSeedProducts(seedProducts) {
  return seedProducts.map(({ id, ...product }) => product);
}

async function seedProductsIfEmpty() {
  if (!isDbConnected()) return;

  const count = await Product.countDocuments();
  if (count === 0) {
    const seedProducts = normalizeSeedProducts(loadProductSeedData());
    await Product.create(seedProducts);
    console.log(`Seeded ${seedProducts.length} products into the database.`);
  }
}

async function seedAdminIfMissing() {
  if (!isDbConnected()) return;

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

app.use(cors());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));
app.use("/uploads", express.static(join(__dirname, "uploads")));

const startupPromise = connectDB()
  .then(async () => {
    if (isDbConnected()) {
      await seedProductsIfEmpty();
      await seedAdminIfMissing();
    }

    if (!process.env.VERCEL) {
      await seedBannersIfMissing();
      await seedHomeSlidersIfMissing();
    }
  })
  .catch((error) => {
    console.error("Startup warning:", error.message);
  });

app.use(async (_req, _res, next) => {
  await startupPromise;
  if (!isDbConnected()) {
    await connectDB();
    if (isDbConnected()) {
      await seedProductsIfEmpty();
      await seedAdminIfMissing();
    }
  }
  next();
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "Musab Fashion API is running",
    database: isDbConnected() ? "connected" : "offline",
  });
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
app.use("/api/orders", orderRoutes);

export default app;
