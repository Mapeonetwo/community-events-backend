const { Pool } = require('pg');

const pool = new Pool({
  connectionString: 'postgresql://postgres.tpnpshdcofrzgfpgqcsy:BiskopEvent2026@aws-1-eu-north-1.pooler.supabase.com:5432/postgres',
  ssl: { rejectUnauthorized: false }
});

pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection FAILED:', err);
  } else {
    console.log('Database connection OK:', res.rows[0].now);
  }
});

module.exports = pool;