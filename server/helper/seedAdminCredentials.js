import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import Admin from '../models/adminModel.js';
import dbConnect from '../utils/dbConnect.js';

const currentFilePath = fileURLToPath(import.meta.url);
const currentDirPath = path.dirname(currentFilePath);
const serverDir = path.dirname(currentDirPath);
dotenv.config({ path: path.join(serverDir, '.env') });

const seedAdminWithCredentials = async () => {
  try {
    await dbConnect();

    const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = String(process.env.ADMIN_PASSWORD || '');
    const adminName = String(process.env.ADMIN_NAME || 'System Admin').trim();

    if (!adminEmail || !adminPassword) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env before seeding');
    }

    const normalizedEmail = adminEmail;
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    const existingAdmin = await Admin.findOne({ email: normalizedEmail });
    if (existingAdmin) {
      existingAdmin.name = existingAdmin.name || adminName;
      existingAdmin.email = normalizedEmail;
      existingAdmin.password = hashedPassword;
      existingAdmin.role = 'admin';
      await existingAdmin.save();

      console.log(`Admin updated successfully with email: ${normalizedEmail}`);
      process.exit(0);
    }

    const newAdmin = new Admin({
      name: adminName,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'admin',
    });

    await newAdmin.save();
    console.log(`Admin created successfully with email: ${normalizedEmail}`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error.message);
    process.exit(1);
  }
};

seedAdminWithCredentials();
