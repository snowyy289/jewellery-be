import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/product.model";
import Category from "../models/category.model";
import path from "path";

// Load env
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MONGODB_URI = process.env.DATABASE || "mongodb://localhost:27017/cosmetic";

// Use arrays of local static images we just generated
const categoryImages: Record<string, string[]> = {
  "nhan": [
    "/images/products/ring.png",
    "/images/products/ring_v2.png",
    "/images/products/ring_v3.png"
  ],
  "day-chuyen": [
    "/images/products/necklace.png",
    "/images/products/necklace_v2.png",
    "/images/products/necklace_v3.png"
  ],
  "bong-tai": [
    "/images/products/earring.png",
    "/images/products/earring_v2.png",
    "/images/products/earring_v3.png"
  ],
  "vong-tay": [
    "/images/products/bracelet.png",
    "/images/products/bracelet_v2.png",
    "/images/products/bracelet_v3.png"
  ],
  "da-quy": [
    "/images/products/gemstone.png",
    "/images/products/gemstone_v2.png",
    "/images/products/gemstone_v3.png"
  ],
  "-a-quy": [ // auto-generated slug fix
    "/images/products/gemstone.png",
    "/images/products/gemstone_v2.png",
    "/images/products/gemstone_v3.png"
  ],
  "phong-thuy": [
    "/images/products/fengshui.png",
    "/images/products/fengshui_v2.png"
  ]
};

async function fixProductImages() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB!");

    const categories = await Category.find();
    console.log(`Found ${categories.length} categories.`);

    let updatedCount = 0;

    for (const cat of categories) {
      const catSlug = cat.slug || "nhan";
      
      // Select appropriate local image array, fallback to ring if not found
      const imageArray = categoryImages[catSlug] || categoryImages["nhan"];
      
      const products = await Product.find({ category_id: cat._id });
      console.log(`Updating ${products.length} products for category: ${cat.title} (${catSlug}) with ${imageArray.length} variations`);

      for (let i = 0; i < products.length; i++) {
        const product = products[i];
        const localImagePath = imageArray[i % imageArray.length];
        
        await Product.updateOne(
          { _id: product._id }, 
          { 
            $set: { 
              thumbnail: localImagePath,
              images: [localImagePath] 
            } 
          }
        );
        updatedCount++;
      }
    }

    console.log(`Successfully updated images for ${updatedCount} products!`);
  } catch (error) {
    console.error("Error updating images:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

fixProductImages();
