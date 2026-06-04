import mongoose from 'mongoose';
import Order from './models/order.model';
import Payment from './models/payment.model';

mongoose.connect('mongodb://snow28092004_db_user:snow28092004@ac-dhmz9p0-shard-00-00.9apfxuh.mongodb.net:27017,ac-dhmz9p0-shard-00-01.9apfxuh.mongodb.net:27017,ac-dhmz9p0-shard-00-02.9apfxuh.mongodb.net:27017/cosmetic?ssl=true&replicaSet=atlas-ff7s5y-shard-0&authSource=admin&retryWrites=true&w=majority').then(async () => {
  try {
    const latestPayment = await Payment.findOne().sort({ createdAt: -1 });
    console.log('Latest Payment:', JSON.stringify(latestPayment, null, 2));
    
    if (latestPayment) {
      const order = await Order.findOne({ order_code: latestPayment.order_code });
      if (order) {
        console.log('Corresponding Order payment_status:', order.payment_status);
        console.log('Corresponding Order status:', order.status);
      } else {
        console.log('Corresponding Order NOT FOUND');
      }
    }
  } catch(e) {
    console.error(e);
  } finally {
    process.exit();
  }
});
