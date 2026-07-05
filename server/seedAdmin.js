/* seedAdmin.js — Creates the admin user */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('./models/User');
const Offer    = require('./models/Offer');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/voyageiq';

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Create admin user
  const existing = await User.findOne({ email: 'admin@voyageiq.com' });
  if (!existing) {
    const hashed = await bcrypt.hash('admin123', 10);
    await User.create({ name: 'Admin', email: 'admin@voyageiq.com', password: hashed, role: 'admin' });
    console.log('✅ Admin user created: admin@voyageiq.com / admin123');
  } else {
    await User.updateOne({ email: 'admin@voyageiq.com' }, { role: 'admin' });
    console.log('✅ Admin role set for existing user');
  }

  // Seed sample offers
  const offers = [
    { code: 'SAVE10', description: '10% off all bookings', discountType: 'percent', discountValue: 10, minAmount: 50, maxUses: 500, validUntil: new Date('2027-12-31'), appliesTo: 'all' },
    { code: 'TRAVEL20', description: '20% off flights', discountType: 'percent', discountValue: 20, minAmount: 100, maxUses: 200, validUntil: new Date('2027-06-30'), appliesTo: 'flight' },
    { code: 'FIRST15', description: '15% off first trip', discountType: 'percent', discountValue: 15, minAmount: 0, maxUses: 1000, validUntil: new Date('2027-12-31'), appliesTo: 'all' },
    { code: 'BUS5', description: '$5 flat off bus tickets', discountType: 'flat', discountValue: 5, minAmount: 20, maxUses: 300, validUntil: new Date('2027-09-30'), appliesTo: 'bus' },
  ];
  for (const o of offers) {
    const ex = await Offer.findOne({ code: o.code });
    if (!ex) { await Offer.create(o); console.log('✅ Offer created:', o.code); }
  }

  await mongoose.disconnect();
  console.log('\n🎉 Done! Login to admin panel at http://localhost:5000/admin.html');
  console.log('   Email: admin@voyageiq.com');
  console.log('   Password: admin123');
}

seed().catch(console.error);
