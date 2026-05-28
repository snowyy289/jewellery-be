import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import { paymentService } from './services/client/payment.service';

async function run() {
  await mongoose.connect(process.env.DATABASE as string);
  
  const orderId = '6a0c833cdeb45b0c657d3cce'; // Pending order
  
  try {
    const result = await paymentService.createPayment(orderId, 'zalopay', '127.0.0.1');
    console.log('--- SUCCESS ---');
    console.log(result);
  } catch (err: any) {
    console.log('--- ERROR ---');
    console.error(err.message);
  }
  
  process.exit(0);
}

run();
