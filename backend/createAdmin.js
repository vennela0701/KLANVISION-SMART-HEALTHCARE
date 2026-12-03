import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';

dotenv.config();

async function createAdmin() {
  try {
    await connectDB();

    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be configured.');
    }

    if (password.length < 12) {
      throw new Error('Admin password must contain at least 12 characters.');
    }

    const existingAdmin = await User.findOne({ role: 'admin' });

    if (existingAdmin) {
      console.log('An admin account already exists. No changes made.');
      return;
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error('This email already belongs to another account.');
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: 'Healthcare Admin',
      email,
      password: hashedPassword,
      role: 'admin'
    });

    console.log('Admin account created successfully.');
  } catch (error) {
    console.error('Admin setup failed:', error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = await import('mongoose');
    await mongoose.default.disconnect();
  }
}

createAdmin();