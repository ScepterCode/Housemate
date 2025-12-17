import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// University seed data for Boston, Austin, and San Francisco
const universities = [
  // Boston
  { name: 'Harvard University', lat: 42.3770, lng: -71.1167, city: 'Cambridge', state: 'MA' },
  { name: 'Massachusetts Institute of Technology', lat: 42.3601, lng: -71.0942, city: 'Cambridge', state: 'MA' },
  { name: 'Boston University', lat: 42.3505, lng: -71.1054, city: 'Boston', state: 'MA' },
  { name: 'Northeastern University', lat: 42.3398, lng: -71.0892, city: 'Boston', state: 'MA' },
  { name: 'Boston College', lat: 42.3355, lng: -71.1685, city: 'Chestnut Hill', state: 'MA' },
  { name: 'Tufts University', lat: 42.4075, lng: -71.1190, city: 'Medford', state: 'MA' },
  
  // Austin
  { name: 'University of Texas at Austin', lat: 30.2849, lng: -97.7341, city: 'Austin', state: 'TX' },
  { name: 'St. Edward\'s University', lat: 30.2307, lng: -97.7558, city: 'Austin', state: 'TX' },
  { name: 'Concordia University Texas', lat: 30.3922, lng: -97.6779, city: 'Austin', state: 'TX' },
  { name: 'Austin Community College', lat: 30.3894, lng: -97.7289, city: 'Austin', state: 'TX' },
  
  // San Francisco Bay Area
  { name: 'Stanford University', lat: 37.4275, lng: -122.1697, city: 'Stanford', state: 'CA' },
  { name: 'University of California, Berkeley', lat: 37.8719, lng: -122.2585, city: 'Berkeley', state: 'CA' },
  { name: 'San Francisco State University', lat: 37.7219, lng: -122.4782, city: 'San Francisco', state: 'CA' },
  { name: 'University of San Francisco', lat: 37.7766, lng: -122.4504, city: 'San Francisco', state: 'CA' },
  { name: 'Santa Clara University', lat: 37.3496, lng: -121.9390, city: 'Santa Clara', state: 'CA' },
  { name: 'San Jose State University', lat: 37.3352, lng: -121.8811, city: 'San Jose', state: 'CA' },
];

// Coworking space seed data
const coworkingSpaces = [
  // Boston
  { name: 'WeWork Seaport', brand: 'WeWork', lat: 42.3519, lng: -71.0453, address: '200 Seaport Blvd', city: 'Boston', state: 'MA' },
  { name: 'WeWork Back Bay', brand: 'WeWork', lat: 42.3505, lng: -71.0763, address: '745 Atlantic Ave', city: 'Boston', state: 'MA' },
  { name: 'Regus Boston Financial District', brand: 'Regus', lat: 42.3559, lng: -71.0550, address: '53 State St', city: 'Boston', state: 'MA' },
  { name: 'Cambridge Innovation Center', brand: 'CIC', lat: 42.3625, lng: -71.0843, address: '1 Broadway', city: 'Cambridge', state: 'MA' },
  { name: 'Workbar Back Bay', brand: 'Workbar', lat: 42.3489, lng: -71.0754, address: '711 Atlantic Ave', city: 'Boston', state: 'MA' },
  { name: 'Spaces Newbury Street', brand: 'Spaces', lat: 42.3519, lng: -71.0764, address: '699 Boylston St', city: 'Boston', state: 'MA' },
  { name: 'The Venture Café', brand: 'Independent', lat: 42.3519, lng: -71.0453, address: '1 Marina Park Dr', city: 'Boston', state: 'MA' },
  { name: 'District Hall', brand: 'Independent', lat: 42.3519, lng: -71.0453, address: '75 Northern Ave', city: 'Boston', state: 'MA' },
  
  // Austin
  { name: 'WeWork Congress', brand: 'WeWork', lat: 30.2672, lng: -97.7431, address: '600 Congress Ave', city: 'Austin', state: 'TX' },
  { name: 'WeWork Domain', brand: 'WeWork', lat: 30.3994, lng: -97.7215, address: '11801 Domain Blvd', city: 'Austin', state: 'TX' },
  { name: 'Regus Austin Downtown', brand: 'Regus', lat: 30.2672, lng: -97.7431, address: '111 Congress Ave', city: 'Austin', state: 'TX' },
  { name: 'Capital Factory', brand: 'Independent', lat: 30.2672, lng: -97.7431, address: '701 Brazos St', city: 'Austin', state: 'TX' },
  { name: 'Industrious Austin', brand: 'Industrious', lat: 30.2672, lng: -97.7431, address: '98 San Jacinto Blvd', city: 'Austin', state: 'TX' },
  { name: 'Link Coworking', brand: 'Link', lat: 30.2672, lng: -97.7431, address: '601 W 6th St', city: 'Austin', state: 'TX' },
  { name: 'Createscape', brand: 'Independent', lat: 30.2672, lng: -97.7431, address: '411 Brazos St', city: 'Austin', state: 'TX' },
  { name: 'Galvanize Austin', brand: 'Galvanize', lat: 30.2672, lng: -97.7431, address: '119 Nueces St', city: 'Austin', state: 'TX' },
  
  // San Francisco
  { name: 'WeWork Salesforce Tower', brand: 'WeWork', lat: 37.7897, lng: -122.3972, address: '415 Mission St', city: 'San Francisco', state: 'CA' },
  { name: 'WeWork SOMA', brand: 'WeWork', lat: 37.7749, lng: -122.4194, address: '995 Market St', city: 'San Francisco', state: 'CA' },
  { name: 'WeWork Financial District', brand: 'WeWork', lat: 37.7897, lng: -122.3972, address: '535 Mission St', city: 'San Francisco', state: 'CA' },
  { name: 'Regus Embarcadero Center', brand: 'Regus', lat: 37.7946, lng: -122.3999, address: '4 Embarcadero Center', city: 'San Francisco', state: 'CA' },
  { name: 'Spaces Financial District', brand: 'Spaces', lat: 37.7897, lng: -122.3972, address: '235 Montgomery St', city: 'San Francisco', state: 'CA' },
  { name: 'Industrious SOMA', brand: 'Industrious', lat: 37.7749, lng: -122.4194, address: '564 Market St', city: 'San Francisco', state: 'CA' },
  { name: 'The Vault', brand: 'Independent', lat: 37.7749, lng: -122.4194, address: '415 Jackson St', city: 'San Francisco', state: 'CA' },
  { name: 'Galvanize San Francisco', brand: 'Galvanize', lat: 37.7749, lng: -122.4194, address: '44 Tehama St', city: 'San Francisco', state: 'CA' },
  { name: 'RocketSpace', brand: 'Independent', lat: 37.7749, lng: -122.4194, address: '180 Sansome St', city: 'San Francisco', state: 'CA' },
  { name: 'Parisoma', brand: 'Independent', lat: 37.7749, lng: -122.4194, address: '169 11th St', city: 'San Francisco', state: 'CA' },
  
  // Additional Bay Area locations
  { name: 'WeWork Palo Alto', brand: 'WeWork', lat: 37.4419, lng: -122.1430, address: '505 Hamilton Ave', city: 'Palo Alto', state: 'CA' },
  { name: 'WeWork Mountain View', brand: 'WeWork', lat: 37.3861, lng: -122.0839, address: '394 Castro St', city: 'Mountain View', state: 'CA' },
  { name: 'Regus San Jose', brand: 'Regus', lat: 37.3382, lng: -121.8863, address: '2033 Gateway Pl', city: 'San Jose', state: 'CA' },
  { name: 'NextSpace Berkeley', brand: 'NextSpace', lat: 37.8715, lng: -122.2730, address: '2081 Center St', city: 'Berkeley', state: 'CA' },
  { name: 'Impact Hub Oakland', brand: 'Impact Hub', lat: 37.8044, lng: -122.2712, address: '2323 Broadway', city: 'Oakland', state: 'CA' },
];

// City hubs seed data - major job centers
const cityHubs = [
  // Boston
  { name: 'Financial District', type: 'business_district', lat: 42.3559, lng: -71.0550, city: 'Boston', state: 'MA', description: 'Major financial and business center' },
  { name: 'Seaport District', type: 'tech_hub', lat: 42.3519, lng: -71.0453, city: 'Boston', state: 'MA', description: 'Innovation and tech hub' },
  { name: 'Kendall Square', type: 'tech_hub', lat: 42.3625, lng: -71.0843, city: 'Cambridge', state: 'MA', description: 'Biotech and tech innovation center' },
  { name: 'Back Bay', type: 'business_district', lat: 42.3505, lng: -71.0763, city: 'Boston', state: 'MA', description: 'Commercial and retail district' },
  
  // Austin
  { name: 'Downtown Austin', type: 'downtown', lat: 30.2672, lng: -97.7431, city: 'Austin', state: 'TX', description: 'Central business district' },
  { name: 'Domain', type: 'business_district', lat: 30.3994, lng: -97.7215, city: 'Austin', state: 'TX', description: 'Mixed-use business and retail area' },
  { name: 'East Austin Tech Hub', type: 'tech_hub', lat: 30.2672, lng: -97.7215, city: 'Austin', state: 'TX', description: 'Emerging tech startup area' },
  
  // San Francisco
  { name: 'Financial District SF', type: 'business_district', lat: 37.7897, lng: -122.3972, city: 'San Francisco', state: 'CA', description: 'Major financial center' },
  { name: 'SOMA', type: 'tech_hub', lat: 37.7749, lng: -122.4194, city: 'San Francisco', state: 'CA', description: 'Tech startup hub' },
  { name: 'Silicon Valley', type: 'tech_hub', lat: 37.3875, lng: -122.0575, city: 'Mountain View', state: 'CA', description: 'Global tech center' },
  { name: 'Palo Alto Downtown', type: 'business_district', lat: 37.4419, lng: -122.1430, city: 'Palo Alto', state: 'CA', description: 'Business and retail center' },
  { name: 'San Jose Downtown', type: 'downtown', lat: 37.3382, lng: -121.8863, city: 'San Jose', state: 'CA', description: 'Downtown business district' },
];

// Transit stations seed data
const transitStations = [
  // Boston - MBTA
  { name: 'South Station', type: 'train', lat: 42.3519, lng: -71.0552, city: 'Boston', state: 'MA', lines: ['Red Line', 'Silver Line', 'Commuter Rail'] },
  { name: 'Park Street', type: 'subway', lat: 42.3564, lng: -71.0624, city: 'Boston', state: 'MA', lines: ['Red Line', 'Green Line'] },
  { name: 'Downtown Crossing', type: 'subway', lat: 42.3555, lng: -71.0603, city: 'Boston', state: 'MA', lines: ['Red Line', 'Orange Line'] },
  { name: 'Back Bay Station', type: 'train', lat: 42.3478, lng: -71.0753, city: 'Boston', state: 'MA', lines: ['Orange Line', 'Commuter Rail'] },
  { name: 'Kendall/MIT', type: 'subway', lat: 42.3625, lng: -71.0865, city: 'Cambridge', state: 'MA', lines: ['Red Line'] },
  { name: 'Harvard Square', type: 'subway', lat: 42.3736, lng: -71.1190, city: 'Cambridge', state: 'MA', lines: ['Red Line'] },
  
  // Austin - CapMetro
  { name: 'Downtown Station', type: 'train', lat: 30.2672, lng: -97.7431, city: 'Austin', state: 'TX', lines: ['Red Line', 'MetroRapid'] },
  { name: 'MLK Jr. Station', type: 'train', lat: 30.2849, lng: -97.7341, city: 'Austin', state: 'TX', lines: ['Red Line'] },
  { name: 'Plaza Saltillo', type: 'train', lat: 30.2615, lng: -97.7215, city: 'Austin', state: 'TX', lines: ['Red Line'] },
  { name: 'Lakeline Station', type: 'train', lat: 30.4447, lng: -97.7994, city: 'Austin', state: 'TX', lines: ['Red Line'] },
  
  // San Francisco - BART & Muni
  { name: 'Embarcadero', type: 'subway', lat: 37.7929, lng: -122.3972, city: 'San Francisco', state: 'CA', lines: ['BART', 'Muni'] },
  { name: 'Montgomery St', type: 'subway', lat: 37.7894, lng: -122.4013, city: 'San Francisco', state: 'CA', lines: ['BART', 'Muni'] },
  { name: 'Powell St', type: 'subway', lat: 37.7844, lng: -122.4079, city: 'San Francisco', state: 'CA', lines: ['BART', 'Muni'] },
  { name: 'Civic Center', type: 'subway', lat: 37.7798, lng: -122.4134, city: 'San Francisco', state: 'CA', lines: ['BART', 'Muni'] },
  { name: 'Caltrain SF', type: 'train', lat: 37.7762, lng: -122.3947, city: 'San Francisco', state: 'CA', lines: ['Caltrain'] },
  { name: 'Millbrae', type: 'train', lat: 37.5996, lng: -122.3869, city: 'Millbrae', state: 'CA', lines: ['BART', 'Caltrain'] },
  { name: 'Palo Alto Caltrain', type: 'train', lat: 37.4433, lng: -122.1643, city: 'Palo Alto', state: 'CA', lines: ['Caltrain'] },
  { name: 'Mountain View Caltrain', type: 'train', lat: 37.3943, lng: -122.0764, city: 'Mountain View', state: 'CA', lines: ['Caltrain'] },
];

async function seedUniversities() {
  console.log('Seeding universities...');
  
  for (const uni of universities) {
    await pool.query(
      `INSERT INTO universities (name, latitude, longitude, city, state, country)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT DO NOTHING`,
      [uni.name, uni.lat, uni.lng, uni.city, uni.state, 'USA']
    );
  }
  
  console.log(`✓ Seeded ${universities.length} universities`);
}

async function seedCoworkingSpaces() {
  console.log('Seeding coworking spaces...');
  
  for (const space of coworkingSpaces) {
    await pool.query(
      `INSERT INTO coworking_spaces (name, brand, latitude, longitude, address, city, state)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT DO NOTHING`,
      [space.name, space.brand, space.lat, space.lng, space.address, space.city, space.state]
    );
  }
  
  console.log(`✓ Seeded ${coworkingSpaces.length} coworking spaces`);
}

async function seedCityHubs() {
  console.log('Seeding city hubs...');
  
  for (const hub of cityHubs) {
    await pool.query(
      `INSERT INTO city_hubs (name, hub_type, latitude, longitude, city, state, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT DO NOTHING`,
      [hub.name, hub.type, hub.lat, hub.lng, hub.city, hub.state, hub.description]
    );
  }
  
  console.log(`✓ Seeded ${cityHubs.length} city hubs`);
}

async function seedTransitStations() {
  console.log('Seeding transit stations...');
  
  for (const station of transitStations) {
    await pool.query(
      `INSERT INTO transit_stations (name, station_type, latitude, longitude, city, state, lines)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT DO NOTHING`,
      [station.name, station.type, station.lat, station.lng, station.city, station.state, station.lines]
    );
  }
  
  console.log(`✓ Seeded ${transitStations.length} transit stations`);
}

async function main() {
  try {
    console.log('Starting database seeding...');
    
    await seedUniversities();
    await seedCoworkingSpaces();
    await seedCityHubs();
    await seedTransitStations();
    
    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
