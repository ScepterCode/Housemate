import dotenv from 'dotenv';
dotenv.config();

import pool from './src/config/database';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

async function createAdmin() {
  try {
    const userId = uuidv4();
    const email = 'admin@housemate.com';
    const password = 'admin123';
    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (user_id, email, password_hash, name, role, verified_email, verification_level, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (email) DO NOTHING`,
      [userId, email, passwordHash, 'Admin User', 'admin', true, 'verified', true]
    );

    console.log('✓ Admin user created successfully!');
    console.log('  Email:', email);
    console.log('  Password:', password);
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('✗ Failed to create admin user:', error);
    process.exit(1);
  }
}

createAdmin();
