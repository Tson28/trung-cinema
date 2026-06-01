/**
 * Script fix admin role - chạy trực tiếp để set role admin
 * Usage: node fix-admin-role.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../backend/.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/trung_cinema';

async function fixAdminRole() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✓ Connected to MongoDB');

    const db = mongoose.connection.db;

    // Check current users
    const users = await db.collection('users').find({}).toArray();
    console.log('\n--- Current users ---');
    users.forEach(u => {
      console.log(`  ${u.email} | role: "${u.role}" | isActive: ${u.isActive}`);
    });

    // Update admin account
    const adminEmail = 'admin@trungcinema.vn';
    const result = await db.collection('users').updateOne(
      { email: adminEmail },
      {
        $set: {
          role: 'admin',
          isActive: true,
        },
        $unset: {
          refreshToken: '',
        },
      }
    );

    if (result.matchedCount === 0) {
      console.log(`\n✗ User ${adminEmail} not found. Creating...`);
      const hashed = await bcrypt.hash('admin123', 12);
      await db.collection('users').insertOne({
        name: 'Admin Trung Cinema',
        email: adminEmail,
        password: hashed,
        phone: '0901234567',
        role: 'admin',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('✓ Created admin account: admin@trungcinema.vn / admin123');
    } else if (result.modifiedCount > 0) {
      console.log(`\n✓ Updated ${adminEmail} → role: admin`);
    } else {
      console.log(`\n✓ ${adminEmail} already has role: admin`);
    }

    // Verify
    const updated = await db.collection('users').findOne({ email: adminEmail });
    console.log(`\n--- After fix ---`);
    console.log(`  ${updated.email} | role: "${updated.role}" | isActive: ${updated.isActive}`);

    await mongoose.disconnect();
    console.log('\n✓ Done!');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    process.exit(1);
  }
}

fixAdminRole();
