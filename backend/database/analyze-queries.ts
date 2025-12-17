/**
 * Database Query Analysis Tool
 * 
 * This script helps identify slow queries and provides optimization recommendations.
 * Run with: node -r ts-node/register database/analyze-queries.ts
 */

import pool from '../src/config/database';

interface QueryStats {
  query: string;
  calls: number;
  total_time: number;
  mean_time: number;
  max_time: number;
}

/**
 * Enable query statistics tracking
 */
async function enableQueryStats() {
  try {
    await pool.query('CREATE EXTENSION IF NOT EXISTS pg_stat_statements');
    console.log('✓ pg_stat_statements extension enabled');
  } catch (error) {
    console.error('✗ Failed to enable pg_stat_statements:', error);
    console.log('Note: This extension may require superuser privileges');
  }
}

/**
 * Get slow queries from pg_stat_statements
 */
async function getSlowQueries(limit: number = 10): Promise<QueryStats[]> {
  try {
    const result = await pool.query(`
      SELECT 
        query,
        calls,
        total_exec_time as total_time,
        mean_exec_time as mean_time,
        max_exec_time as max_time
      FROM pg_stat_statements
      WHERE query NOT LIKE '%pg_stat_statements%'
      ORDER BY mean_exec_time DESC
      LIMIT $1
    `, [limit]);

    return result.rows;
  } catch (error: any) {
    if (error.message.includes('pg_stat_statements')) {
      console.log('pg_stat_statements extension not available');
      return [];
    }
    throw error;
  }
}

/**
 * Analyze a specific query with EXPLAIN ANALYZE
 */
async function explainQuery(query: string, params: any[] = []): Promise<string> {
  try {
    const explainQuery = `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${query}`;
    const result = await pool.query(explainQuery, params);
    return JSON.stringify(result.rows[0], null, 2);
  } catch (error: any) {
    return `Error analyzing query: ${error.message}`;
  }
}

/**
 * Get table sizes and index usage
 */
async function getTableStats() {
  const query = `
    SELECT 
      schemaname,
      tablename,
      pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS total_size,
      pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) AS table_size,
      pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS index_size,
      n_live_tup AS row_count,
      n_dead_tup AS dead_rows
    FROM pg_stat_user_tables
    ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
  `;

  const result = await pool.query(query);
  return result.rows;
}

/**
 * Get index usage statistics
 */
async function getIndexStats() {
  const query = `
    SELECT 
      schemaname,
      tablename,
      indexname,
      idx_scan AS index_scans,
      idx_tup_read AS tuples_read,
      idx_tup_fetch AS tuples_fetched,
      pg_size_pretty(pg_relation_size(indexrelid)) AS index_size
    FROM pg_stat_user_indexes
    ORDER BY idx_scan ASC, pg_relation_size(indexrelid) DESC
  `;

  const result = await pool.query(query);
  return result.rows;
}

/**
 * Get missing indexes recommendations
 */
async function getMissingIndexes() {
  const query = `
    SELECT 
      schemaname,
      tablename,
      attname AS column_name,
      n_distinct,
      correlation
    FROM pg_stats
    WHERE schemaname = 'public'
      AND n_distinct > 100
      AND correlation < 0.5
    ORDER BY n_distinct DESC
  `;

  const result = await pool.query(query);
  return result.rows;
}

/**
 * Main analysis function
 */
async function analyzeDatabase() {
  console.log('='.repeat(80));
  console.log('DATABASE QUERY ANALYSIS');
  console.log('='.repeat(80));
  console.log();

  // Enable query stats
  await enableQueryStats();
  console.log();

  // Get slow queries
  console.log('TOP 10 SLOWEST QUERIES:');
  console.log('-'.repeat(80));
  const slowQueries = await getSlowQueries(10);
  
  if (slowQueries.length === 0) {
    console.log('No query statistics available. Run some queries first.');
  } else {
    slowQueries.forEach((q, index) => {
      console.log(`\n${index + 1}. Mean Time: ${q.mean_time.toFixed(2)}ms | Calls: ${q.calls}`);
      console.log(`   Query: ${q.query.substring(0, 100)}...`);
    });
  }
  console.log();

  // Get table stats
  console.log('\nTABLE STATISTICS:');
  console.log('-'.repeat(80));
  const tableStats = await getTableStats();
  console.table(tableStats);

  // Get index stats
  console.log('\nINDEX USAGE STATISTICS:');
  console.log('-'.repeat(80));
  const indexStats = await getIndexStats();
  
  // Show unused indexes (0 scans)
  const unusedIndexes = indexStats.filter(idx => idx.index_scans === '0');
  if (unusedIndexes.length > 0) {
    console.log('\n⚠️  UNUSED INDEXES (consider removing):');
    console.table(unusedIndexes);
  }

  // Show most used indexes
  const topIndexes = indexStats
    .filter(idx => parseInt(idx.index_scans) > 0)
    .sort((a, b) => parseInt(b.index_scans) - parseInt(a.index_scans))
    .slice(0, 10);
  
  if (topIndexes.length > 0) {
    console.log('\n✓ TOP 10 MOST USED INDEXES:');
    console.table(topIndexes);
  }

  // Get missing index recommendations
  console.log('\nPOTENTIAL MISSING INDEXES:');
  console.log('-'.repeat(80));
  const missingIndexes = await getMissingIndexes();
  
  if (missingIndexes.length === 0) {
    console.log('No obvious missing indexes detected.');
  } else {
    console.log('Consider adding indexes on these high-cardinality columns:');
    console.table(missingIndexes.slice(0, 10));
  }

  console.log();
  console.log('='.repeat(80));
  console.log('ANALYSIS COMPLETE');
  console.log('='.repeat(80));
}

/**
 * Example: Analyze a specific query
 */
async function analyzeSpecificQuery() {
  console.log('\nEXAMPLE: Analyzing roommate search query...');
  console.log('-'.repeat(80));

  const query = `
    SELECT 
      u.user_id,
      u.name,
      p.budget_min,
      p.budget_max,
      p.smoking,
      p.pets_allowed
    FROM users u
    JOIN profiles p ON u.user_id = p.user_id
    WHERE u.is_active = true
      AND p.budget_min >= 800
      AND p.budget_max <= 1500
      AND p.smoking = false
    LIMIT 20
  `;

  const explanation = await explainQuery(query);
  console.log(explanation);
}

// Run the analysis
(async () => {
  try {
    await analyzeDatabase();
    
    // Optionally analyze a specific query
    // await analyzeSpecificQuery();
    
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('Analysis failed:', error);
    await pool.end();
    process.exit(1);
  }
})();
