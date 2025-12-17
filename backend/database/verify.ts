import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

interface VerificationResult {
  check: string;
  status: 'PASS' | 'FAIL' | 'WARN';
  message: string;
}

const results: VerificationResult[] = [];

function addResult(check: string, status: 'PASS' | 'FAIL' | 'WARN', message: string) {
  results.push({ check, status, message });
}

async function verifyConnection() {
  try {
    const result = await pool.query('SELECT NOW()');
    addResult('Database Connection', 'PASS', `Connected at ${result.rows[0].now}`);
    return true;
  } catch (error: any) {
    addResult('Database Connection', 'FAIL', error.message);
    return false;
  }
}

async function verifyExtensions() {
  try {
    const result = await pool.query(`
      SELECT extname, extversion 
      FROM pg_extension 
      WHERE extname IN ('postgis', 'uuid-ossp', 'pgcrypto')
      ORDER BY extname
    `);

    const extensions = result.rows.map((r) => r.extname);
    const required = ['postgis', 'uuid-ossp', 'pgcrypto'];

    for (const ext of required) {
      if (extensions.includes(ext)) {
        const version = result.rows.find((r) => r.extname === ext)?.extversion;
        addResult(`Extension: ${ext}`, 'PASS', `Version ${version}`);
      } else {
        addResult(`Extension: ${ext}`, 'FAIL', 'Not installed');
      }
    }
  } catch (error: any) {
    addResult('Extensions Check', 'FAIL', error.message);
  }
}

async function verifyTables() {
  const requiredTables = [
    'users',
    'profiles',
    'listings',
    'listing_photos',
    'conversations',
    'messages',
    'match_interactions',
    'reports',
    'universities',
    'coworking_spaces',
    'migrations',
  ];

  try {
    const result = await pool.query(`
      SELECT tablename 
      FROM pg_tables 
      WHERE schemaname = 'public'
      ORDER BY tablename
    `);

    const existingTables = result.rows.map((r) => r.tablename);

    for (const table of requiredTables) {
      if (existingTables.includes(table)) {
        // Get row count
        const countResult = await pool.query(`SELECT COUNT(*) FROM ${table}`);
        const count = countResult.rows[0].count;
        addResult(`Table: ${table}`, 'PASS', `Exists (${count} rows)`);
      } else {
        addResult(`Table: ${table}`, 'FAIL', 'Does not exist');
      }
    }
  } catch (error: any) {
    addResult('Tables Check', 'FAIL', error.message);
  }
}

async function verifyIndexes() {
  try {
    const result = await pool.query(`
      SELECT 
        schemaname,
        tablename,
        COUNT(*) as index_count
      FROM pg_indexes
      WHERE schemaname = 'public'
      GROUP BY schemaname, tablename
      ORDER BY tablename
    `);

    const totalIndexes = result.rows.reduce((sum, row) => sum + parseInt(row.index_count), 0);
    
    if (totalIndexes > 0) {
      addResult('Indexes', 'PASS', `${totalIndexes} indexes created across ${result.rows.length} tables`);
      
      // Check for important geospatial indexes
      const geoIndexResult = await pool.query(`
        SELECT tablename, indexname
        FROM pg_indexes
        WHERE schemaname = 'public'
        AND indexname LIKE '%location%'
      `);
      
      if (geoIndexResult.rows.length > 0) {
        addResult('Geospatial Indexes', 'PASS', `${geoIndexResult.rows.length} location indexes found`);
      } else {
        addResult('Geospatial Indexes', 'WARN', 'No location indexes found');
      }
    } else {
      addResult('Indexes', 'WARN', 'No indexes found');
    }
  } catch (error: any) {
    addResult('Indexes Check', 'FAIL', error.message);
  }
}

async function verifyTriggers() {
  try {
    const result = await pool.query(`
      SELECT 
        trigger_name,
        event_object_table
      FROM information_schema.triggers
      WHERE trigger_schema = 'public'
      ORDER BY event_object_table, trigger_name
    `);

    if (result.rows.length > 0) {
      addResult('Triggers', 'PASS', `${result.rows.length} triggers found`);
      
      // Check for updated_at triggers
      const updatedAtTriggers = result.rows.filter(r => 
        r.trigger_name.includes('updated_at')
      );
      
      if (updatedAtTriggers.length >= 3) {
        addResult('Updated_at Triggers', 'PASS', `${updatedAtTriggers.length} triggers for timestamp updates`);
      } else {
        addResult('Updated_at Triggers', 'WARN', `Only ${updatedAtTriggers.length} updated_at triggers found`);
      }
    } else {
      addResult('Triggers', 'WARN', 'No triggers found');
    }
  } catch (error: any) {
    addResult('Triggers Check', 'FAIL', error.message);
  }
}

async function verifyMigrations() {
  try {
    const result = await pool.query(`
      SELECT name, executed_at 
      FROM migrations 
      ORDER BY id
    `);

    if (result.rows.length === 9) {
      addResult('Migrations', 'PASS', `All 9 migrations executed`);
    } else if (result.rows.length > 0) {
      addResult('Migrations', 'WARN', `${result.rows.length}/9 migrations executed`);
    } else {
      addResult('Migrations', 'FAIL', 'No migrations executed');
    }
  } catch (error: any) {
    addResult('Migrations Check', 'FAIL', error.message);
  }
}

async function verifySeedData() {
  try {
    // Check universities
    const uniResult = await pool.query('SELECT COUNT(*) FROM universities');
    const uniCount = parseInt(uniResult.rows[0].count);
    
    if (uniCount >= 16) {
      addResult('Universities Seed', 'PASS', `${uniCount} universities seeded`);
    } else if (uniCount > 0) {
      addResult('Universities Seed', 'WARN', `Only ${uniCount} universities seeded (expected 16)`);
    } else {
      addResult('Universities Seed', 'WARN', 'No universities seeded (run: npm run seed)');
    }

    // Check coworking spaces
    const spaceResult = await pool.query('SELECT COUNT(*) FROM coworking_spaces');
    const spaceCount = parseInt(spaceResult.rows[0].count);
    
    if (spaceCount >= 35) {
      addResult('Coworking Spaces Seed', 'PASS', `${spaceCount} coworking spaces seeded`);
    } else if (spaceCount > 0) {
      addResult('Coworking Spaces Seed', 'WARN', `Only ${spaceCount} coworking spaces seeded (expected 35+)`);
    } else {
      addResult('Coworking Spaces Seed', 'WARN', 'No coworking spaces seeded (run: npm run seed)');
    }
  } catch (error: any) {
    addResult('Seed Data Check', 'FAIL', error.message);
  }
}

async function verifyGeospatialFunctions() {
  try {
    // Test basic PostGIS function
    const result = await pool.query(`
      SELECT ST_Distance(
        ST_SetSRID(ST_MakePoint(-71.0589, 42.3601), 4326)::geography,
        ST_SetSRID(ST_MakePoint(-71.0942, 42.3601), 4326)::geography
      ) / 1609.34 AS distance_miles
    `);

    const distance = parseFloat(result.rows[0].distance_miles);
    
    if (distance > 0 && distance < 10) {
      addResult('Geospatial Functions', 'PASS', `ST_Distance working (test: ${distance.toFixed(2)} miles)`);
    } else {
      addResult('Geospatial Functions', 'WARN', 'Unexpected distance calculation result');
    }
  } catch (error: any) {
    addResult('Geospatial Functions', 'FAIL', error.message);
  }
}

async function verifyConstraints() {
  try {
    const result = await pool.query(`
      SELECT 
        tc.table_name,
        tc.constraint_type,
        COUNT(*) as count
      FROM information_schema.table_constraints tc
      WHERE tc.table_schema = 'public'
      GROUP BY tc.table_name, tc.constraint_type
      ORDER BY tc.table_name, tc.constraint_type
    `);

    const constraints = result.rows;
    const primaryKeys = constraints.filter(c => c.constraint_type === 'PRIMARY KEY').length;
    const foreignKeys = constraints.filter(c => c.constraint_type === 'FOREIGN KEY').length;
    const checks = constraints.filter(c => c.constraint_type === 'CHECK').length;

    addResult('Primary Keys', 'PASS', `${primaryKeys} tables have primary keys`);
    addResult('Foreign Keys', 'PASS', `${foreignKeys} foreign key constraints`);
    addResult('Check Constraints', 'PASS', `${checks} check constraints`);
  } catch (error: any) {
    addResult('Constraints Check', 'FAIL', error.message);
  }
}

function printResults() {
  console.log('\n' + '='.repeat(80));
  console.log('DATABASE VERIFICATION REPORT');
  console.log('='.repeat(80) + '\n');

  const passCount = results.filter((r) => r.status === 'PASS').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;
  const warnCount = results.filter((r) => r.status === 'WARN').length;

  for (const result of results) {
    const icon = result.status === 'PASS' ? '✓' : result.status === 'FAIL' ? '✗' : '⚠';
    const color = result.status === 'PASS' ? '\x1b[32m' : result.status === 'FAIL' ? '\x1b[31m' : '\x1b[33m';
    const reset = '\x1b[0m';
    
    console.log(`${color}${icon} ${result.check.padEnd(30)}${reset} ${result.message}`);
  }

  console.log('\n' + '='.repeat(80));
  console.log(`SUMMARY: ${passCount} passed, ${failCount} failed, ${warnCount} warnings`);
  console.log('='.repeat(80) + '\n');

  if (failCount > 0) {
    console.log('❌ Verification FAILED. Please address the issues above.');
    return false;
  } else if (warnCount > 0) {
    console.log('⚠️  Verification completed with warnings. Review warnings above.');
    return true;
  } else {
    console.log('✅ All verifications PASSED! Database is ready.');
    return true;
  }
}

async function main() {
  console.log('Starting database verification...\n');

  const connected = await verifyConnection();
  
  if (!connected) {
    console.error('\n❌ Cannot connect to database. Please check:');
    console.error('   1. PostgreSQL is running (docker compose up -d postgres)');
    console.error('   2. DATABASE_URL in .env is correct');
    console.error('   3. Database credentials are valid\n');
    process.exit(1);
  }

  await verifyExtensions();
  await verifyTables();
  await verifyIndexes();
  await verifyTriggers();
  await verifyConstraints();
  await verifyMigrations();
  await verifySeedData();
  await verifyGeospatialFunctions();

  const success = printResults();

  await pool.end();
  process.exit(success ? 0 : 1);
}

main();
