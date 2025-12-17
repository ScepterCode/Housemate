const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:1234567890@localhost:5432/Housemates'
});

const SALT_ROUNDS = 10;

async function quickSeed() {
  console.log('🌱 Quick seeding database...\n');

  try {
    // Check existing users
    const existingUsers = await pool.query('SELECT COUNT(*) FROM users');
    console.log(`Found ${existingUsers.rows[0].count} existing users`);

    // Get existing user IDs
    const usersResult = await pool.query('SELECT user_id, email FROM users');
    const userMap = {};
    usersResult.rows.forEach(u => {
      userMap[u.email] = u.user_id;
    });

    // Create profiles for existing users if they don't have one
    for (const email of Object.keys(userMap)) {
      const userId = userMap[email];
      
      // Check if profile exists
      const profileCheck = await pool.query('SELECT profile_id FROM profiles WHERE user_id = $1', [userId]);
      
      if (profileCheck.rows.length === 0) {
        console.log(`Creating profile for ${email}...`);
        
        const isStudent = email.includes('student') || email.includes('@bu.edu') || email.includes('@mit.edu');
        
        if (isStudent) {
          await pool.query(`
            INSERT INTO profiles (user_id, age, gender, budget_min, budget_max, smoking, pets_allowed, sleep_habits, university, bio)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          `, [userId, 22, 'female', 800, 1200, false, false, 'early_bird', 'Boston University', 'Student looking for a roommate']);
        } else {
          await pool.query(`
            INSERT INTO profiles (user_id, age, gender, budget_min, budget_max, smoking, pets_allowed, sleep_habits, industry, bio)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          `, [userId, 28, 'male', 1200, 1800, false, true, 'flexible', 'Technology', 'Professional looking for a roommate']);
        }
      }
    }

    // Create some test listings
    const listingsCount = await pool.query('SELECT COUNT(*) FROM listings');
    console.log(`\nFound ${listingsCount.rows[0].count} existing listings`);

    if (listingsCount.rows[0].count < 5 && Object.keys(userMap).length > 0) {
      console.log('Creating test listings...');
      
      const userIds = Object.values(userMap);
      
      const testListings = [
        {
          rent: 1200,
          utilities: 150,
          deposit: 1200,
          lease_terms: 'semester',
          move_in_date: '2026-09-01',
          lat: 42.3601,
          lng: -71.0589,
          address: '123 Commonwealth Ave, Boston, MA 02215',
          amenities: ['wifi', 'laundry', 'gym'],
          description: 'Cozy 2BR apartment near BU campus'
        },
        {
          rent: 1500,
          utilities: 120,
          deposit: 1500,
          lease_terms: 'annual',
          move_in_date: '2026-08-01',
          lat: 42.3736,
          lng: -71.1097,
          address: '456 Harvard St, Cambridge, MA 02138',
          amenities: ['wifi', 'parking', 'petFriendly'],
          description: 'Modern 1BR in Cambridge, pet-friendly'
        },
        {
          rent: 1800,
          utilities: 180,
          deposit: 1800,
          lease_terms: 'annual',
          move_in_date: '2026-07-15',
          lat: 42.3505,
          lng: -71.0763,
          address: '789 Beacon St, Boston, MA 02215',
          amenities: ['wifi', 'gym', 'doorman', 'rooftop'],
          description: 'Luxury studio in Back Bay with amazing views'
        }
      ];

      for (let i = 0; i < Math.min(testListings.length, userIds.length); i++) {
        const listing = testListings[i];
        const userId = userIds[i];
        
        await pool.query(`
          INSERT INTO listings (user_id, rent, utilities, deposit, lease_terms, move_in_date, latitude, longitude, address, amenities, description, status)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        `, [
          userId,
          listing.rent,
          listing.utilities,
          listing.deposit,
          listing.lease_terms,
          listing.move_in_date,
          listing.lat,
          listing.lng,
          listing.address,
          JSON.stringify(listing.amenities),
          listing.description,
          'approved'
        ]);
        
        console.log(`✓ Created listing: ${listing.address}`);
      }
    }

    // Summary
    const finalUsers = await pool.query('SELECT COUNT(*) FROM users');
    const finalProfiles = await pool.query('SELECT COUNT(*) FROM profiles');
    const finalListings = await pool.query('SELECT COUNT(*) FROM listings');

    console.log('\n✅ Seeding complete!');
    console.log(`📊 Database summary:`);
    console.log(`   Users: ${finalUsers.rows[0].count}`);
    console.log(`   Profiles: ${finalProfiles.rows[0].count}`);
    console.log(`   Listings: ${finalListings.rows[0].count}`);
    console.log('\n🔑 Test credentials:');
    console.log('   student@example.com / Student123!');
    console.log('   professional@example.com / Professional123!');
    console.log('   admin@housemate.com / admin123');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await pool.end();
  }
}

quickSeed();
