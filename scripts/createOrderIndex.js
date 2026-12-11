// Migration script to ensure the compound index on Order (sellerId, buyerId, status) exists.
// Run with: `node scripts/createOrderIndex.js`

import mongoose from 'mongoose';
import Order from '../Backend/models/order.model.js';
import dotenv from 'dotenv';

dotenv.config();

const run = async () => {
  try {
    const mongoUri = process.env.MONGO || process.env.MONGO_URI || 'mongodb://localhost:27017/campus_exchange';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');
    await Order.syncIndexes(); // creates missing indexes, leaves existing ones untouched
    console.log('✅ Order indexes synced (sellerId, buyerId, status compound index ensured)');
    await mongoose.disconnect();
    console.log('🛑 Disconnected');
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
};

run();
