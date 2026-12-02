require("dotenv").config();
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
// Every response here is JSON, and JSON compresses extremely well. Without
// this the API ships raw JSON on every page load.
const compression = require("compression");
const PORT = process.env.PORT || 5000;
const BASE_URL = process.env.BASE_URL || "http://localhost";

const routes = require("./routes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || `${BASE_URL}:${PORT}`)
  .split(",")
  .map((o) => o.trim());

app.use(cors({ origin: allowedOrigins }));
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
  res.status(404).json({ error: "Not founds" });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Zentrapay API listening on http://192.168.6.11:${PORT}`);
});
