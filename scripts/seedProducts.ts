import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/product.model";
import Category from "../models/category.model";
import Brand from "../models/brand.model";
import path from "path";

// Load env from root
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const MONGODB_URI = process.env.DATABASE || "mongodb://localhost:27017/cosmetic";

const sampleImages = [
  "https://images.unsplash.com/photo-1599643478524-fb66f7ca265b?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1605100804763-247f661c6e61?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1588444839799-eb00f4904618?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1622398925373-3f9eba0e4e7c?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1599643477877-530eb83abc8e?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1589674781759-c21c37956a44?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1603561596112-0a132b757442?auto=format&fit=crop&q=80&w=800"
];

const categoryNames = ["Nhẫn", "Dây Chuyền", "Bông Tai", "Vòng Tay", "Đá Quý", "Phong Thủy"];

function slugify(str: string) {
  return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-');
}

function getRandomName(categoryName: string, index: number) {
  const adjectives = ["Tinh Khiết", "Hoàng Gia", "Mùa Xuân", "Cao Cấp", "Ánh Sao", "Vintage", "Pha Lê", "Đá Xanh", "Bạch Kim", "Vàng Ý 18K", "Ruby", "Sapphire", "Kim Cương"];
  const adj = adjectives[index % adjectives.length];
  return `${categoryName} ${adj} Mẫu ${Math.floor(Math.random() * 900) + 100}`;
}

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB!");

    // Get or create Brand
    let brand = await Brand.findOne({ deleted: false });
    if (!brand) {
      brand = await Brand.create({ title: "Jewelry Eco", status: "active", deleted: false, slug: "jewelry-eco" });
    }

    const products = [];

    // Ensure all 6 categories exist
    for (const catName of categoryNames) {
      // Find category case-insensitively or exactly
      let category = await Category.findOne({ title: catName, deleted: false });
      if (!category) {
         category = await Category.create({ 
             title: catName, 
             status: "active", 
             deleted: false, 
             slug: slugify(catName) 
         });
      }

      console.log(`Generating 50 products for Category: ${catName}...`);

      for (let i = 0; i < 50; i++) {
        const name = getRandomName(catName, i);
        const price = Math.floor(Math.random() * 100 + 10) * 100000; // 1M to 11M
        const img = sampleImages[(i + categoryNames.indexOf(catName)) % sampleImages.length];
        
        products.push({
          title: name,
          slug: slugify(name) + "-" + Date.now() + "-" + i + "-" + Math.floor(Math.random() * 1000),
          description: `Tuyệt tác ${name} được chế tác tinh xảo, đại diện cho dòng sản phẩm ${catName} đỉnh cao của thương hiệu. Tôn vinh vẻ đẹp sang trọng và quý phái của người đeo.`,
          price: price,
          discountPercentage: Math.floor(Math.random() * 20), // 0-19% discount
          stock: Math.floor(Math.random() * 50) + 5,
          sku: "JEW-" + Date.now().toString().slice(-4) + "-" + i + "-" + Math.floor(Math.random() * 10000),
          category_id: category._id,
          brand_id: brand._id,
          thumbnail: img,
          images: [img],
          featured: i < 3, // Make 3 products per category featured
          status: "active",
          position: i,
          tags: ["luxury", "jewelry", slugify(catName)]
        });
      }
    }

    // Insert chunks to avoid max document size limits if any, though 300 is fine
    console.log(`Inserting ${products.length} products...`);
    await Product.insertMany(products);
    console.log(`Successfully seeded ${products.length} products!`);
    
  } catch (error) {
    console.error("Seeding error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected from MongoDB");
  }
}

seed();
