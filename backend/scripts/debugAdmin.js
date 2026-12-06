import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

dotenv.config();

const debug = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');

  // Find admin
  const admin = await User.findOne({ email: 'atsadmin12@gmail.com' });
  if (!admin) {
    console.log('❌ Admin NOT found in database');
    process.exit(1);
  }

  console.log('✅ Admin found:', admin.email, '| role:', admin.role);
  console.log('   Stored hash:', admin.password);

  // Test password
  const match = await bcrypt.compare('ATSadmin2026', admin.password);
  console.log('   Password match for "ATSadmin2026":', match);

  if (!match) {
    console.log('\n🔧 Fixing: deleting and recreating admin...');
    await User.deleteOne({ email: 'atsadmin12@gmail.com' });

    const newAdmin = new User({
      name: 'Admin User',
      email: 'atsadmin12@gmail.com',
      password: 'ATSadmin2026',
      role: 'admin',
      phoneNumber: '0000000000',
      gender: 'male',
    });
    await newAdmin.save();

    // Verify
    const saved = await User.findOne({ email: 'atsadmin12@gmail.com' });
    const verify = await bcrypt.compare('ATSadmin2026', saved.password);
    console.log('✅ New admin created. Password match:', verify);
    console.log('   New hash:', saved.password);
  }

  process.exit(0);
};

debug().catch(err => { console.error(err); process.exit(1); });
