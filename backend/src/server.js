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

const allowedOrigins = [
  "backend01musatechnologies36forzentrapay-km9u9ranh.vercel.app",
  "http://localhost:5173",
  "http://localhost:5000",
];

// Allow production, local dev, and Vercel preview URLs for this project
const corsOptions = {
  origin(origin, callback) {
    // Allow non-browser or same-origin requests that omit the Origin header
    if (!origin) return callback(null, true);

    const isExactMatch = allowedOrigins.includes(origin);
    const isVercelPreview = /^https:\/\/zentrapay-website[a-z0-9-]*\.vercel\.app$/i.test(origin);

    if (isExactMatch || isVercelPreview) {
      return callback(null, true);
    }

    return callback(new Error(`Origin not allowed by CORS: ${origin}`));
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