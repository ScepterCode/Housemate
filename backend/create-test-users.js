const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');

const pool = new Pool({
  connectionString: 'postgresql://postgres:1234567890@localhost:5432/Housemates'
});

async function createTestUsers() {
  try {
    console.log('Creating test users...\n');

    // Student User
    const studentId = uuidv4();
    const studentEmail = 'student@example.com';
    const studentPassword = 'Student123!';
    const studentHash = await bcrypt.hash(studentPassword, 10);

    const studentResult = await pool.query(
      `INSERT INTO users (user_id, email, password_hash, name, role, verified_email, verification_level, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (email) DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         name = EXCLUDED.name,
         role = EXCLUDED.role,
         verified_email = EXCLUDED.verified_email,
         verification_level = EXCLUDED.verification_level,
         is_active = EXCLUDED.is_active
       RETURNING user_id`,
      [studentId, studentEmail, studentHash, 'Emma Johnson', 'student', true, 'basic', true]
    );
    
    const actualStudentId = studentResult.rows[0].user_id;

    // Create profile for student
    await pool.query(
      `INSERT INTO profiles (user_id, age, gender, pronouns, budget_min, budget_max, bio, smoking, pets_allowed, sleep_habits, accessibility_needed, university, major)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       ON CONFLICT (user_id) DO UPDATE SET
         age = EXCLUDED.age,
         gender = EXCLUDED.gender,
         budget_min = EXCLUDED.budget_min,
         budget_max = EXCLUDED.budget_max,
         bio = EXCLUDED.bio`,
      [actualStudentId, 22, 'female', 'she/her', 800, 1200, 'Computer Science student at Boston University looking for a clean, quiet roommate. I enjoy studying, reading, and occasional social gatherings. Non-smoker, no pets.', false, false, 'early_bird', false, 'Boston University', 'Computer Science']
    );

    console.log('✓ Student user created successfully!');

    // Professional User
    const professionalId = uuidv4();
    const professionalEmail = 'professional@example.com';
    const professionalPassword = 'Professional123!';
    const professionalHash = await bcrypt.hash(professionalPassword, 10);

    const professionalResult = await pool.query(
      `INSERT INTO users (user_id, email, password_hash, name, role, verified_email, verification_level, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (email) DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         name = EXCLUDED.name,
         role = EXCLUDED.role,
         verified_email = EXCLUDED.verified_email,
         verification_level = EXCLUDED.verification_level,
         is_active = EXCLUDED.is_active
       RETURNING user_id`,
      [professionalId, professionalEmail, professionalHash, 'Michael Chen', 'professional', true, 'premium', true]
    );
    
    const actualProfessionalId = professionalResult.rows[0].user_id;

    // Create profile for professional
    await pool.query(
      `INSERT INTO profiles (user_id, age, gender, pronouns, budget_min, budget_max, bio, smoking, pets_allowed, sleep_habits, accessibility_needed)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (user_id) DO UPDATE SET
         age = EXCLUDED.age,
         gender = EXCLUDED.gender,
         budget_min = EXCLUDED.budget_min,
         budget_max = EXCLUDED.budget_max,
         bio = EXCLUDED.bio`,
      [actualProfessionalId, 28, 'male', 'he/him', 1200, 1800, 'Software engineer working in downtown Boston. Looking for a professional roommate who values cleanliness and mutual respect. I work regular hours and enjoy cooking, hiking, and tech meetups on weekends.', false, true, 'flexible', false]
    );

    console.log('✓ Professional user created successfully!');

    console.log('\n=== Test Users Created ===\n');
    console.log('Student Account:');
    console.log('  Email:', studentEmail);
    console.log('  Password:', studentPassword);
    console.log('  Name: Emma Johnson');
    console.log('  Role: Student');
    console.log('  Budget: $800 - $1200');
    console.log('');
    console.log('Professional Account:');
    console.log('  Email:', professionalEmail);
    console.log('  Password:', professionalPassword);
    console.log('  Name: Michael Chen');
    console.log('  Role: Professional');
    console.log('  Budget: $1200 - $1800');
    console.log('');

    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('✗ Failed to create test users:', error.message);
    process.exit(1);
  }
}

createTestUsers();
