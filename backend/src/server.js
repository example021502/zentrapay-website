// Load environment variables from .env into process.env
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
// Every response here is JSON, and JSON compresses extremely well. Without
// this the API ships raw JSON on every page load.
const compression = require("compression");

const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
// Default to 5000 locally if PORT is not set in .env or the hosting environment
const PORT = process.env.PORT || 5000;

// Parse comma-separated origins from environment variables and trim whitespace
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Allow configured origins plus any zentrapay* Vercel preview/production deployment
const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser or same-origin requests that omit the Origin header
    if (!origin) return callback(null, true);

    const isExactMatch = allowedOrigins.includes(origin);
    const isVercelPreview = /^https:\/\/zentrapay[a-z0-9-]*\.vercel\.app$/i.test(origin);

    if (isExactMatch || isVercelPreview) {
      return callback(null, true);
    }

    // Decline disallowed origins cleanly without triggering a 500 error handler
    return callback(null, false);
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));
// Explicitly handle CORS preflight OPTIONS requests across all routes
app.options(/.*/, cors(corsOptions));

// Must be registered before express.json()/morgan so it can wrap the response.
app.use(compression());
app.use(express.json());
// "dev" writes a line to stdout per request; "tiny" keeps the timing line but
// drops the rest, which is less I/O per request under load.
app.use(morgan("tiny"));

// Root route to confirm the Express app responds cleanly
app.get("/", (_req, res) => {
  res.status(200).json({ ok: true, service: "zentrapay-backend" });
});

// Database check route using the CommonJS db module
app.get("/health/db", async (_req, res) => {
  try {
    const { query } = require("./config/db");
    const { rows } = await query("SELECT NOW() AS now");
    res.status(200).json({ ok: true, now: rows[0]?.now });
  } catch (err) {
    console.error("DB check error:", err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.use("/api", routes);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Zentrapay API listening on port ${PORT}`);
});