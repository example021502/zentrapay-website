// Load local .env only when running outside hosted environments like Vercel
if (!process.env.VERCEL) {
  await import("dotenv/config");
}

import postgres from "postgres";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// Keep max connections low for serverless functions connecting via Supabase pooler
const sql = postgres(connectionString, {
  ssl: "require",
  max: 1,
  idle_timeout: 20,
  connect_timeout: 10,
});

// Helper supporting parameterized text queries ($1, $2...) for existing callers
export async function query(text, params = []) {
  const safeParams = Array.isArray(params) ? params : [params];
  const rows = await sql.unsafe(text, safeParams);
  return { rows, rowCount: rows.length };
}

export default sql;