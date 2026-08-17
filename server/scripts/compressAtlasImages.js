import "dotenv/config";
import dns from "dns";
import mongoose from "mongoose";
import { compressImageDataUrl } from "../utils/productImageStorage.js";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

async function compressIfNeeded(value) {
  if (typeof value !== "string" || !value.startsWith("data:image")) {
    return { value, changed: false };
  }

  const compressed = await compressImageDataUrl(value);
  return { value: compressed.dataUrl, changed: compressed.dataUrl !== value };
}

async function run() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not set");
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const products = await mongoose.connection.db.collection("products").find({}).toArray();
  let updated = 0;

  for (const product of products) {
    const main = await compressIfNeeded(product.image);
    const extras = [];
    let extrasChanged = false;

    for (const image of product.images || []) {
      const extra = await compressIfNeeded(image);
      extras.push(extra.value);
      extrasChanged = extrasChanged || extra.changed;
    }

    if (!main.changed && !extrasChanged) continue;

    await mongoose.connection.db.collection("products").updateOne(
      { _id: product._id },
      { $set: { image: main.value, images: extras } },
    );
    updated += 1;
    console.log(`Compressed: ${product.name}`);
  }

  console.log(`Done. Updated ${updated} of ${products.length} products.`);
  await mongoose.disconnect();
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
