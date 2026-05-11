require('dotenv').config();
const mongoose = require('mongoose');

const clearStockData = async () => {
  try {
    await mongoose.connect(process.env.DATABASE);
    console.log('✅ Connected to MongoDB');
    
    const StockImport = mongoose.model('StockImport', new mongoose.Schema({}, { strict: false }), 'stock_imports');
    const StockExport = mongoose.model('StockExport', new mongoose.Schema({}, { strict: false }), 'stock_exports');
    
    const importResult = await StockImport.deleteMany({});
    console.log(`✅ Deleted ${importResult.deletedCount} stock import records`);
    
    const exportResult = await StockExport.deleteMany({});
    console.log(`✅ Deleted ${exportResult.deletedCount} stock export records`);
    
    await mongoose.connection.close();
    console.log('✅ Done!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
};

clearStockData();
