import { Pool } from 'pg';
import * as fs from 'fs';
import * as path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

interface Migration {
  id: number;
  name: string;
  executed_at: Date;
}

async function createMigrationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

async function getExecutedMigrations(): Promise<string[]> {
  const result = await pool.query<Migration>(
    'SELECT name FROM migrations ORDER BY id'
  );
  return result.rows.map((row) => row.name);
}

async function getMigrationFiles(): Promise<string[]> {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir);
  return files.filter((f) => f.endsWith('.sql')).sort();
}

async function runMigration(filename: string) {
  const filepath = path.join(__dirname, 'migrations', filename);
  const sql = fs.readFileSync(filepath, 'utf-8');

  console.log(`Running migration: ${filename}`);

  await pool.query('BEGIN');
  try {
    await pool.query(sql);
    await pool.query('INSERT INTO migrations (name) VALUES ($1)', [filename]);
    await pool.query('COMMIT');
    console.log(`✓ Migration ${filename} completed`);
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error(`✗ Migration ${filename} failed:`, error);
    throw error;
  }
}

async function migrateUp() {
  await createMigrationsTable();

  const executed = await getExecutedMigrations();
  const allMigrations = await getMigrationFiles();

  const pending = allMigrations.filter((m) => !executed.includes(m));

  if (pending.length === 0) {
    console.log('No pending migrations');
    return;
  }

  console.log(`Found ${pending.length} pending migration(s)`);

  for (const migration of pending) {
    await runMigration(migration);
  }

  console.log('All migrations completed successfully');
}

async function migrateDown() {
  const executed = await getExecutedMigrations();

  if (executed.length === 0) {
    console.log('No migrations to rollback');
    return;
  }

  const lastMigration = executed[executed.length - 1];
  console.log(`Rolling back migration: ${lastMigration}`);

  // Note: This is a simple implementation. In production, you'd want separate down migration files
  await pool.query('BEGIN');
  try {
    await pool.query('DELETE FROM migrations WHERE name = $1', [lastMigration]);
    await pool.query('COMMIT');
    console.log(`✓ Rolled back ${lastMigration}`);
    console.log('Note: Schema changes were not reverted. Manual cleanup may be required.');
  } catch (error) {
    await pool.query('ROLLBACK');
    console.error('✗ Rollback failed:', error);
    throw error;
  }
}

async function main() {
  const command = process.argv[2];

  try {
    switch (command) {
      case 'up':
        await migrateUp();
        break;
      case 'down':
        await migrateDown();
        break;
      default:
        console.log('Usage: npm run migrate:up | npm run migrate:down');
        process.exit(1);
    }
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

main();
