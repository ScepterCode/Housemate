const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

const pool = new Pool({
  connectionString: 'postgresql://postgres:1234567890@localhost:5432/Housemates'
});

async function createAdmin() {
  try {
    const userId = uuidv4();
    const email = 'admin@housemate.com';
    const password = 'admin123';
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (user_id, email, password_hash, name, role, verified_email, verification_level, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (email) DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         name = EXCLUDED.name,
         role = EXCLUDED.role,
         verified_email = EXCLUDED.verified_email,
         verification_level = EXCLUDED.verification_level,
         is_active = EXCLUDED.is_active
       RETURNING user_id, email, name, role`,
      [userId, email, passwordHash, 'Admin User', 'admin', true, 'premium', true]
    );

    console.log('✓ Admin user created successfully!');
    console.log('  User ID:', result.rows[0].user_id);
    console.log('  Email:', result.rows[0].email);
    console.log('  Name:', result.rows[0].name);
    console.log('  Role:', result.rows[0].role);
    console.log('  Password:', password);
    console.log('\nYou can now login to the admin dashboard at http://localhost:3001');
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('✗ Failed to create admin user:', error.message);
    process.exit(1);
  }
}

createAdmin();
