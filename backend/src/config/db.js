// Load local environment variables when running outside Vercel
if (!process.env.VERCEL) {
  require("dotenv").config();
}

const { Pool } = require("pg");

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// Configure SSL for Supabase Postgres and keep pool size small for serverless functions
const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 2,
  idleTimeoutMillis: 20000,
  connectionTimeoutMillis: 10000,
});

// Log unexpected idle client errors instead of crashing the process
pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL client error:", err);
});

// Execute parameterized SQL queries ($1, $2, ...)
const query = (text, params) => pool.query(text, params);

module.exports = {
  pool,
  query,
};