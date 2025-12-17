import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const SALT_ROUNDS = 12;

// Test user data with varied profiles
const testUsers = [
  // Students - Boston
  {
    email: 'emma.johnson@bu.edu',
    password: 'TestPass123!',
    name: 'Emma Johnson',
    role: 'student',
    profile: {
      age: 20,
      gender: 'female',
      pronouns: 'she/her',
      budget_min: 800,
      budget_max: 1200,
      smoking: false,
      pets_allowed: false,
      sleep_habits: 'early_bird',
      accessibility_needed: false,
      university: 'Boston University',
      major: 'Computer Science',
      bio: 'CS major looking for a quiet roommate near BU campus.',
    },
  },
  {
    email: 'alex.chen@mit.edu',
    password: 'TestPass123!',
    name: 'Alex Chen',
    role: 'student',
    profile: {
      age: 21,
      gender: 'non-binary',
      pronouns: 'they/them',
      budget_min: 900,
      budget_max: 1400,
      smoking: false,
      pets_allowed: true,
      sleep_habits: 'night_owl',
      accessibility_needed: false,
      university: 'Massachusetts Institute of Technology',
      major: 'Electrical Engineering',
      bio: 'MIT engineering student, cat lover, looking for LGBTQ+ friendly housing.',
    },
  },
  {
    email: 'sarah.martinez@harvard.edu',
    password: 'TestPass123!',
    name: 'Sarah Martinez',
    role: 'student',
    profile: {
      age: 19,
      gender: 'female',
      pronouns: 'she/her',
      budget_min: 1000,
      budget_max: 1500,
      smoking: false,
      pets_allowed: false,
      sleep_habits: 'flexible',
      accessibility_needed: true,
      university: 'Harvard University',
      major: 'Biology',
      bio: 'Pre-med student seeking accessible housing near Harvard campus.',
    },
  },
  // Students - Austin
  {
    email: 'jake.williams@utexas.edu',
    password: 'TestPass123!',
    name: 'Jake Williams',
    role: 'student',
    profile: {
      age: 22,
      gender: 'male',
      pronouns: 'he/him',
      budget_min: 600,
      budget_max: 900,
      smoking: false,
      pets_allowed: true,
      sleep_habits: 'night_owl',
      accessibility_needed: false,
      university: 'University of Texas at Austin',
      major: 'Business',
      bio: 'UT senior, dog owner, looking for roommate near campus.',
    },
  },
  {
    email: 'maria.garcia@utexas.edu',
    password: 'TestPass123!',
    name: 'Maria Garcia',
    role: 'student',
    profile: {
      age: 20,
      gender: 'female',
      pronouns: 'she/her',
      budget_min: 700,
      budget_max: 1000,
      smoking: false,
      pets_allowed: false,
      sleep_habits: 'early_bird',
      accessibility_needed: false,
      university: 'University of Texas at Austin',
      major: 'Psychology',
      bio: 'Psychology major, clean and organized, looking for similar roommate.',
    },
  },
  // Students - San Francisco
  {
    email: 'david.kim@stanford.edu',
    password: 'TestPass123!',
    name: 'David Kim',
    role: 'student',
    profile: {
      age: 21,
      gender: 'male',
      pronouns: 'he/him',
      budget_min: 1200,
      budget_max: 1800,
      smoking: false,
      pets_allowed: false,
      sleep_habits: 'flexible',
      accessibility_needed: false,
      university: 'Stanford University',
      major: 'Computer Science',
      bio: 'Stanford CS student, looking for roommate near campus or Palo Alto.',
    },
  },
  {
    email: 'lisa.wong@berkeley.edu',
    password: 'TestPass123!',
    name: 'Lisa Wong',
    role: 'student',
    profile: {
      age: 20,
      gender: 'female',
      pronouns: 'she/her',
      budget_min: 1000,
      budget_max: 1400,
      smoking: false,
      pets_allowed: true,
      sleep_habits: 'night_owl',
      accessibility_needed: false,
      university: 'University of California, Berkeley',
      major: 'Data Science',
      bio: 'Berkeley data science major, cat owner, looking for roommate near campus.',
    },
  },
  // Young Professionals - Boston
  {
    email: 'michael.brown@email.com',
    password: 'TestPass123!',
    name: 'Michael Brown',
    role: 'professional',
    profile: {
      age: 25,
      gender: 'male',
      pronouns: 'he/him',
      budget_min: 1200,
      budget_max: 1800,
      smoking: false,
      pets_allowed: false,
      sleep_habits: 'early_bird',
      accessibility_needed: false,
      industry: 'Finance',
      workplace_lat: 42.3559,
      workplace_lng: -71.0550,
      bio: 'Financial analyst working in downtown Boston, looking for professional roommate.',
    },
  },
  {
    email: 'jennifer.lee@email.com',
    password: 'TestPass123!',
    name: 'Jennifer Lee',
    role: 'professional',
    profile: {
      age: 27,
      gender: 'female',
      pronouns: 'she/her',
      budget_min: 1400,
      budget_max: 2000,
      smoking: false,
      pets_allowed: true,
      sleep_habits: 'flexible',
      accessibility_needed: false,
      industry: 'Technology',
      workplace_lat: 42.3625,
      workplace_lng: -71.0843,
      bio: 'Software engineer at Kendall Square startup, dog owner.',
    },
  },
  // Young Professionals - Austin
  {
    email: 'chris.taylor@email.com',
    password: 'TestPass123!',
    name: 'Chris Taylor',
    role: 'professional',
    profile: {
      age: 24,
      gender: 'male',
      pronouns: 'he/him',
      budget_min: 900,
      budget_max: 1300,
      smoking: false,
      pets_allowed: false,
      sleep_habits: 'night_owl',
      accessibility_needed: false,
      industry: 'Technology',
      workplace_lat: 30.2672,
      workplace_lng: -97.7431,
      bio: 'Tech startup employee in downtown Austin, looking for roommate.',
    },
  },
  {
    email: 'amanda.rodriguez@email.com',
    password: 'TestPass123!',
    name: 'Amanda Rodriguez',
    role: 'professional',
    profile: {
      age: 26,
      gender: 'female',
      pronouns: 'she/her',
      budget_min: 1000,
      budget_max: 1500,
      smoking: false,
      pets_allowed: false,
      sleep_habits: 'early_bird',
      accessibility_needed: false,
      industry: 'Marketing',
      workplace_lat: 30.3994,
      workplace_lng: -97.7215,
      bio: 'Marketing manager working in Domain area, clean and organized.',
    },
  },
  // Young Professionals - San Francisco
  {
    email: 'ryan.patel@email.com',
    password: 'TestPass123!',
    name: 'Ryan Patel',
    role: 'professional',
    profile: {
      age: 28,
      gender: 'male',
      pronouns: 'he/him',
      budget_min: 1800,
      budget_max: 2500,
      smoking: false,
      pets_allowed: false,
      sleep_habits: 'flexible',
      accessibility_needed: false,
      industry: 'Technology',
      workplace_lat: 37.7897,
      workplace_lng: -122.3972,
      bio: 'Senior software engineer in SOMA, looking for professional roommate.',
    },
  },
  {
    email: 'nicole.anderson@email.com',
    password: 'TestPass123!',
    name: 'Nicole Anderson',
    role: 'professional',
    profile: {
      age: 25,
      gender: 'female',
      pronouns: 'she/her',
      budget_min: 1600,
      budget_max: 2200,
      smoking: false,
      pets_allowed: true,
      sleep_habits: 'early_bird',
      accessibility_needed: false,
      industry: 'Design',
      workplace_lat: 37.7749,
      workplace_lng: -122.4194,
      bio: 'UX designer working in SF, cat owner, looking for creative roommate.',
    },
  },
];

// Test listing data across different price ranges and locations
const testListings = [
  // Boston listings
  {
    userEmail: 'emma.johnson@bu.edu',
    rent: 1100,
    utilities: 100,
    deposit: 1100,
    lease_terms: 'semester',
    move_in_date: '2026-08-15',
    lat: 42.3505,
    lng: -71.1054,
    address: '123 Commonwealth Ave, Boston, MA 02215',
    amenities: ['wifi', 'laundry', 'heating'],
    is_sudo_agent: false,
    description: 'Cozy 2BR apartment near BU campus, walking distance to classes.',
  },
  {
    userEmail: 'michael.brown@email.com',
    rent: 1600,
    utilities: 150,
    deposit: 1600,
    lease_terms: 'annual',
    move_in_date: '2026-07-01',
    lat: 42.3559,
    lng: -71.0550,
    address: '456 State St, Boston, MA 02109',
    amenities: ['wifi', 'gym', 'parking', 'petFriendly'],
    is_sudo_agent: true,
    reason_leaving: 'Relocating for new job',
    lease_transferable: true,
    description: 'Modern 1BR in Financial District, close to T station and restaurants.',
  },
  {
    userEmail: 'sarah.martinez@harvard.edu',
    rent: 1400,
    utilities: 120,
    deposit: 1400,
    lease_terms: 'semester',
    move_in_date: '2026-09-01',
    lat: 42.3736,
    lng: -71.1190,
    address: '789 Harvard St, Cambridge, MA 02138',
    amenities: ['wifi', 'laundry', 'heating', 'accessible'],
    is_sudo_agent: false,
    description: 'Accessible 2BR apartment near Harvard Square, wheelchair friendly.',
  },
  // Austin listings
  {
    userEmail: 'jake.williams@utexas.edu',
    rent: 850,
    utilities: 80,
    deposit: 850,
    lease_terms: 'semester',
    move_in_date: '2026-08-20',
    lat: 30.2849,
    lng: -97.7341,
    address: '321 Guadalupe St, Austin, TX 78705',
    amenities: ['wifi', 'laundry', 'petFriendly', 'parking'],
    is_sudo_agent: false,
    description: 'Spacious 3BR near UT campus, pet-friendly, great for students.',
  },
  {
    userEmail: 'chris.taylor@email.com',
    rent: 1200,
    utilities: 100,
    deposit: 1200,
    lease_terms: 'annual',
    move_in_date: '2026-06-01',
    lat: 30.2672,
    lng: -97.7431,
    address: '555 Congress Ave, Austin, TX 78701',
    amenities: ['wifi', 'gym', 'pool', 'parking'],
    is_sudo_agent: true,
    reason_leaving: 'Moving in with partner',
    lease_transferable: true,
    description: 'Luxury 1BR in downtown Austin, walking distance to tech companies.',
  },
  {
    userEmail: 'maria.garcia@utexas.edu',
    rent: 950,
    utilities: 90,
    deposit: 950,
    lease_terms: 'semester',
    move_in_date: '2026-08-15',
    lat: 30.2849,
    lng: -97.7341,
    address: '888 West Campus Dr, Austin, TX 78705',
    amenities: ['wifi', 'laundry', 'heating', 'cooling'],
    is_sudo_agent: false,
    description: 'Clean 2BR apartment in West Campus, quiet building.',
  },
  // San Francisco listings
  {
    userEmail: 'david.kim@stanford.edu',
    rent: 1700,
    utilities: 150,
    deposit: 1700,
    lease_terms: 'semester',
    move_in_date: '2026-09-15',
    lat: 37.4275,
    lng: -122.1697,
    address: '100 Campus Dr, Stanford, CA 94305',
    amenities: ['wifi', 'laundry', 'parking', 'gym'],
    is_sudo_agent: false,
    description: 'Modern 2BR near Stanford campus, great for grad students.',
  },
  {
    userEmail: 'ryan.patel@email.com',
    rent: 2200,
    utilities: 180,
    deposit: 2200,
    lease_terms: 'annual',
    move_in_date: '2026-07-01',
    lat: 37.7897,
    lng: -122.3972,
    address: '200 Mission St, San Francisco, CA 94105',
    amenities: ['wifi', 'gym', 'parking', 'doorman', 'rooftop'],
    is_sudo_agent: true,
    reason_leaving: 'Buying a house',
    lease_transferable: true,
    description: 'Luxury 1BR in Financial District, amazing city views.',
  },
  {
    userEmail: 'lisa.wong@berkeley.edu',
    rent: 1300,
    utilities: 120,
    deposit: 1300,
    lease_terms: 'semester',
    move_in_date: '2026-08-20',
    lat: 37.8719,
    lng: -122.2585,
    address: '456 Telegraph Ave, Berkeley, CA 94704',
    amenities: ['wifi', 'laundry', 'petFriendly'],
    is_sudo_agent: false,
    description: 'Charming 2BR near UC Berkeley, cat-friendly building.',
  },
  {
    userEmail: 'nicole.anderson@email.com',
    rent: 2000,
    utilities: 160,
    deposit: 2000,
    lease_terms: 'annual',
    move_in_date: '2026-06-15',
    lat: 37.7749,
    lng: -122.4194,
    address: '789 Market St, San Francisco, CA 94103',
    amenities: ['wifi', 'gym', 'petFriendly', 'parking'],
    is_sudo_agent: false,
    description: 'Stylish 1BR in SOMA, perfect for young professionals.',
  },
];

// Test conversation pairs
const testConversations = [
  {
    user1Email: 'emma.johnson@bu.edu',
    user2Email: 'alex.chen@mit.edu',
    messages: [
      { senderEmail: 'emma.johnson@bu.edu', content: 'Hi! I saw your profile and we seem like a great match!' },
      { senderEmail: 'alex.chen@mit.edu', content: 'Hey Emma! Thanks for reaching out. I agree, our budgets align well.' },
      { senderEmail: 'emma.johnson@bu.edu', content: 'Are you looking for housing near MIT or somewhere in between our campuses?' },
      { senderEmail: 'alex.chen@mit.edu', content: 'I\'m flexible! Somewhere with good T access would be ideal.' },
    ],
  },
  {
    user1Email: 'jake.williams@utexas.edu',
    user2Email: 'maria.garcia@utexas.edu',
    messages: [
      { senderEmail: 'jake.williams@utexas.edu', content: 'Hi Maria! Fellow Longhorn here. Looking for roommates?' },
      { senderEmail: 'maria.garcia@utexas.edu', content: 'Hi Jake! Yes, I am. Are you okay with dogs?' },
      { senderEmail: 'jake.williams@utexas.edu', content: 'Actually I have a dog! He\'s super friendly.' },
    ],
  },
  {
    user1Email: 'david.kim@stanford.edu',
    user2Email: 'ryan.patel@email.com',
    messages: [
      { senderEmail: 'david.kim@stanford.edu', content: 'Hi! I\'m interested in your listing on Mission St.' },
      { senderEmail: 'ryan.patel@email.com', content: 'Great! It\'s a really nice place. When are you looking to move in?' },
      { senderEmail: 'david.kim@stanford.edu', content: 'I\'m flexible, but ideally by September for the school year.' },
      { senderEmail: 'ryan.patel@email.com', content: 'That works! The lease is transferable starting July 1st.' },
      { senderEmail: 'david.kim@stanford.edu', content: 'Perfect! Can we schedule a video tour?' },
    ],
  },
  {
    user1Email: 'michael.brown@email.com',
    user2Email: 'jennifer.lee@email.com',
    messages: [
      { senderEmail: 'michael.brown@email.com', content: 'Hi Jennifer! I work in the Financial District too. Want to connect?' },
      { senderEmail: 'jennifer.lee@email.com', content: 'Hi Michael! Sure, always good to meet other professionals in the area.' },
    ],
  },
  {
    user1Email: 'chris.taylor@email.com',
    user2Email: 'amanda.rodriguez@email.com',
    messages: [
      { senderEmail: 'chris.taylor@email.com', content: 'Hey! I saw you work in the Domain area. I\'m downtown but looking to move closer.' },
      { senderEmail: 'amanda.rodriguez@email.com', content: 'Hi Chris! The Domain is great, lots of restaurants and shops nearby.' },
      { senderEmail: 'chris.taylor@email.com', content: 'That sounds perfect. Are you looking for a roommate or a place?' },
    ],
  },
];

async function seedTestUsers() {
  console.log('Seeding test users and profiles...');
  
  const userIdMap: { [email: string]: string } = {};
  
  for (const user of testUsers) {
    try {
      // Hash password
      const passwordHash = await bcrypt.hash(user.password, SALT_ROUNDS);
      const userId = uuidv4();
      
      // Create user
      await pool.query(
        `INSERT INTO users (user_id, email, password_hash, name, role, verified_email, verification_level, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
         ON CONFLICT (email) DO NOTHING`,
        [userId, user.email, passwordHash, user.name, user.role, true, 'basic']
      );
      
      userIdMap[user.email] = userId;
      
      // Create profile
      const profile = user.profile;
      
      if (user.role === 'student') {
        await pool.query(
          `INSERT INTO profiles (profile_id, user_id, age, gender, pronouns, budget_min, budget_max, 
           smoking, pets_allowed, sleep_habits, accessibility_needed, university, major, bio, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, NOW(), NOW())
           ON CONFLICT (user_id) DO NOTHING`,
          [
            uuidv4(),
            userId,
            profile.age,
            profile.gender,
            profile.pronouns,
            profile.budget_min,
            profile.budget_max,
            profile.smoking,
            profile.pets_allowed,
            profile.sleep_habits,
            profile.accessibility_needed,
            profile.university,
            profile.major,
            profile.bio,
          ]
        );
      } else {
        // Professional
        await pool.query(
          `INSERT INTO profiles (profile_id, user_id, age, gender, pronouns, budget_min, budget_max, 
           smoking, pets_allowed, sleep_habits, accessibility_needed, industry, workplace_latitude, workplace_longitude, bio, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
           ON CONFLICT (user_id) DO NOTHING`,
          [
            uuidv4(),
            userId,
            profile.age,
            profile.gender,
            profile.pronouns,
            profile.budget_min,
            profile.budget_max,
            profile.smoking,
            profile.pets_allowed,
            profile.sleep_habits,
            profile.accessibility_needed,
            profile.industry,
            profile.workplace_lng,
            profile.workplace_lat,
            profile.bio,
          ]
        );
      }
    } catch (error) {
      console.error(`Failed to seed user ${user.email}:`, error);
    }
  }
  
  console.log(`✓ Seeded ${testUsers.length} test users with profiles`);
  return userIdMap;
}

async function seedTestListings(userIdMap: { [email: string]: string }) {
  console.log('Seeding test listings...');
  
  for (const listing of testListings) {
    try {
      const userId = userIdMap[listing.userEmail];
      if (!userId) {
        console.warn(`User not found for email: ${listing.userEmail}`);
        continue;
      }
      
      const listingId = uuidv4();
      
      await pool.query(
        `INSERT INTO listings (listing_id, user_id, rent, utilities, deposit, lease_terms, move_in_date, 
         latitude, longitude, address, amenities, is_sudo_agent, reason_leaving, lease_transferable, description, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, NOW(), NOW())
         ON CONFLICT DO NOTHING`,
        [
          listingId,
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
          listing.is_sudo_agent,
          listing.reason_leaving || null,
          listing.lease_transferable || null,
          listing.description,
          'approved', // Auto-approve test listings
        ]
      );
    } catch (error) {
      console.error(`Failed to seed listing for ${listing.userEmail}:`, error);
    }
  }
  
  console.log(`✓ Seeded ${testListings.length} test listings`);
}

async function seedTestConversations(userIdMap: { [email: string]: string }) {
  console.log('Seeding test conversations and messages...');
  
  for (const conv of testConversations) {
    try {
      const user1Id = userIdMap[conv.user1Email];
      const user2Id = userIdMap[conv.user2Email];
      
      if (!user1Id || !user2Id) {
        console.warn(`Users not found for conversation: ${conv.user1Email} <-> ${conv.user2Email}`);
        continue;
      }
      
      // Ensure user1_id < user2_id for the check constraint
      const [smallerId, largerId] = user1Id < user2Id ? [user1Id, user2Id] : [user2Id, user1Id];
      
      // Create conversation
      const conversationId = uuidv4();
      await pool.query(
        `INSERT INTO conversations (conversation_id, user1_id, user2_id, created_at, last_message_at)
         VALUES ($1, $2, $3, NOW(), NOW())
         ON CONFLICT DO NOTHING`,
        [conversationId, smallerId, largerId]
      );
      
      // Create messages
      for (let i = 0; i < conv.messages.length; i++) {
        const msg = conv.messages[i];
        const senderId = userIdMap[msg.senderEmail];
        
        if (!senderId) {
          console.warn(`Sender not found: ${msg.senderEmail}`);
          continue;
        }
        
        // Stagger message timestamps
        const messageTime = new Date();
        messageTime.setMinutes(messageTime.getMinutes() - (conv.messages.length - i) * 5);
        
        await pool.query(
          `INSERT INTO messages (message_id, conversation_id, sender_id, content, read, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [uuidv4(), conversationId, senderId, msg.content, i < conv.messages.length - 1, messageTime]
        );
      }
    } catch (error) {
      console.error(`Failed to seed conversation:`, error);
    }
  }
  
  console.log(`✓ Seeded ${testConversations.length} test conversations with messages`);
}

async function main() {
  try {
    console.log('Starting test data seeding...');
    console.log('This will create test users, profiles, listings, and conversations.');
    console.log('All test users will have password: TestPass123!\n');
    
    const userIdMap = await seedTestUsers();
    await seedTestListings(userIdMap);
    await seedTestConversations(userIdMap);
    
    console.log('\n✅ Test data seeding completed successfully!');
    console.log('\nTest user credentials:');
    console.log('Email: emma.johnson@bu.edu | Password: TestPass123!');
    console.log('Email: alex.chen@mit.edu | Password: TestPass123!');
    console.log('Email: michael.brown@email.com | Password: TestPass123!');
    console.log('...and more (see seed-test-data.ts for full list)\n');
  } catch (error) {
    console.error('Test data seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
