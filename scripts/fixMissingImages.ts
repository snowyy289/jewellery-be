import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/product.model";
import path from "path";

// Load env
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MONGODB_URI = process.env.DATABASE || "mongodb://localhost:27017/cosmetic";

const defaultImage = "https://images.unsplash.com/photo-1599643478524-fb66f7ca265b?auto=format&fit=crop&q=80&w=800";

async function fixMissingImages() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB!");

    // Find products without thumbnail or images array is empty or thumbnail is empty string
    const productsWithoutImages = await Product.find({
      $or: [
        { thumbnail: { $exists: false } },
        { thumbnail: null },
        { thumbnail: "" },
        { images: { $size: 0 } },
        { images: { $exists: false } }
      ]
    });

    console.log(`Found ${productsWithoutImages.length} products without images.`);

    let updatedCount = 0;
    for (const product of productsWithoutImages) {
      const updateData: any = {};
      if (!product.thumbnail) {
        updateData.thumbnail = defaultImage;
      }
      if (!product.images || product.images.length === 0) {
        updateData.images = [defaultImage];
      }
      
      await Product.updateOne({ _id: product._id }, { $set: updateData });
      updatedCount++;
    }

    console.log(`Successfully updated ${updatedCount} products with default images!`);
  } catch (error) {
    console.error("Error fixing images:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

fixMissingImages();
