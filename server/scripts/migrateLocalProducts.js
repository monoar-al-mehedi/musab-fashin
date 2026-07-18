import "dotenv/config";
import dns from "dns";
import { readFileSync, existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverRoot = join(__dirname, "..");
const LOCAL_URI = "mongodb://127.0.0.1:27017/musab-fashion";

function filePathToDataUrl(imagePath) {
  if (!imagePath?.startsWith("/uploads/")) {
    return imagePath;
  }

  const filePath = join(serverRoot, imagePath.replace(/^\//, ""));
  if (!existsSync(filePath)) {
    console.warn(`Missing file: ${filePath}`);
    return imagePath;
  }

  const buffer = readFileSync(filePath);
  const extension = filePath.split(".").pop()?.toLowerCase() || "jpg";
  const mimeType =
    extension === "png" ? "image/png" : extension === "webp" ? "image/webp" : "image/jpeg";

  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

async function migrate() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  const localConn = await mongoose.createConnection(LOCAL_URI).asPromise();
  const atlasConn = await mongoose.createConnection(process.env.MONGODB_URI).asPromise();

  const localProducts = await localConn.db.collection("products").find({}).toArray();
  console.log(`Found ${localProducts.length} local products`);

  let migrated = 0;
  let skipped = 0;

  for (const product of localProducts) {
    const { _id, __v, ...productData } = product;
    const existing = await atlasConn.db
      .collection("products")
      .findOne({ name: product.name, image: product.image });

    if (existing) {
      skipped += 1;
      console.log(`Skip (exists): ${product.name}`);
      continue;
    }

    const payload = {
      ...productData,
      image: filePathToDataUrl(product.image),
      images: (product.images || []).map(filePathToDataUrl),
    };

    await atlasConn.db.collection("products").insertOne(payload);
    migrated += 1;
    console.log(`Migrated: ${product.name}`);
  }

  const atlasCount = await atlasConn.db.collection("products").countDocuments();
  console.log(`Done. Migrated: ${migrated}, skipped: ${skipped}, atlas total: ${atlasCount}`);

  await localConn.close();
  await atlasConn.close();
}

migrate().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
