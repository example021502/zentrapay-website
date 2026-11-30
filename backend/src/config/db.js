
// Load local .env variables when running locally outside hosted environments
import "dotenv/config";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// Configure SSL for Supabase and keep connection count small for serverless/pooled use
const sql = postgres(connectionString, {
  ssl: "require",
  max: 5,
  idle_timeout: 20,
  connect_timeout: 10,
});

// Helper supporting parameterized text queries ($1, $2...) for existing callers
export async function query(text, params = []) {
  const rows = await sql.unsafe(text, params);
  return { rows, rowCount: rows.length };
}

export default sql;