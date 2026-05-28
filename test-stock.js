require('dotenv').config();
const mongoose = require('mongoose');
const { default: Product } = require('./models/product.model');
const { orderService } = require('./services/client/order.service');

async function test() {
  await mongoose.connect(process.env.MONGO_URL || 'mongodb+srv://admin:admin@cluster0.pbgixx9.mongodb.net/cosmetic-eco');
  console.log('Connected to DB');

  const products = await Product.find().limit(1);
  if (products.length > 0) {
    console.log('Product stock before:', products[0].stock);
  }
  
  process.exit(0);
}

test().catch(console.error);
