import 'dotenv/config';
import * as database from './config/database';
import Order from './models/order.model';
import Payment from './models/payment.model';

async function run() {
  await database.connect();
  try {
    const order = await Order.findOne({ order_code: 'ORD-260529-009' });
    if (!order) {
      console.log('Order ORD-260529-009 not found!');
      process.exit(1);
    }
    console.log('Order details:', JSON.stringify(order, null, 2));

    const payments = await Payment.find({ order_id: order._id });
    console.log('Payments associated with this order:', JSON.stringify(payments, null, 2));
  } catch (error) {
    console.error('Error during test:', error);
  } finally {
    process.exit(0);
  }
}

run();
