/**
 * Script fix admin role - chạy từ backend folder
 * Usage: cd backend && node ../fix-admin-role.js
 */
require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/trung_cinema'

async function fixAdminRole() {
  try {
    await mongoose.connect(MONGODB_URI)
    console.log('Connected to MongoDB')

    const db = mongoose.connection.db

    // Check current users
    const users = await db.collection('users').find({}).toArray()
    console.log('\n--- Current users ---')
    users.forEach(u => {
      console.log(`  ${u.email} | role: "${u.role}" | isActive: ${u.isActive}`)
    })

    // Update admin account
    const adminEmail = 'admin@trungcinema.vn'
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
    )

    if (result.matchedCount === 0) {
      console.log(`\nUser ${adminEmail} not found. Creating...`)
      const hashed = await bcrypt.hash('admin123', 12)
      await db.collection('users').insertOne({
        name: 'Admin Trung Cinema',
        email: adminEmail,
        password: hashed,
        phone: '0901234567',
        role: 'admin',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      console.log('Created admin account: admin@trungcinema.vn / admin123')
    } else if (result.modifiedCount > 0) {
      console.log(`\nUpdated ${adminEmail} -> role: admin`)
    } else {
      console.log(`\n${adminEmail} already has role: admin`)
    }

    // Also check if currently logged-in user needs admin
    console.log('\nNote: If you are logged in as a non-admin user, please logout and login again as admin@trungcinema.vn')
    console.log('Admin credentials: admin@trungcinema.vn / admin123')

    await mongoose.disconnect()
    console.log('\nDone!')
    process.exit(0)
  } catch (error) {
    console.error('Error:', error.message)
    process.exit(1)
  }
}

fixAdminRole()
