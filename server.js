/**
 * ETLPro Mock OAuth2 Protected API
 *
 * Render-deployable Express app that validates Auth0 RS256 JWTs
 * and returns stable nested JSON for ETLPro connector testing.
 */

const express = require("express");
const { auth } = require("express-oauth2-jwt-bearer");

const app = express();
const PORT = process.env.PORT || 3001;

// ── Auth0 RS256 JWT middleware (applied globally) ───────────────────────────
const jwtCheck = auth({
  audience: process.env.AUTH0_AUDIENCE || "https://etlpro-test-api",
  issuerBaseURL:
    process.env.AUTH0_ISSUER_BASE_URL ||
    "https://dev-co5vq50cxpkho4oz.us.auth0.com/",
  tokenSigningAlg: "RS256",
});

// Health check — must be BEFORE global auth middleware
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "etlpro-mock-api", timestamp: new Date().toISOString() });
});

// Apply JWT validation to all routes below this line
app.use(jwtCheck);

// ── Protected endpoint ──────────────────────────────────────────────────────
app.get("/api/test/oauth-data", (_req, res) => {
  res.json({
    records: [
      {
        order_id: 1001,
        customer: { name: "Krishnaveni", city: "Chennai" },
        items: [
          { sku: "A101", qty: 2 },
          { sku: "A102", qty: 1 },
        ],
        status: "Delivered",
      },
      {
        order_id: 1002,
        customer: { name: "Arjun", city: "Bengaluru" },
        items: [{ sku: "B201", qty: 5 }],
        status: "Processing",
      },
      {
        order_id: 1003,
        customer: { name: "Meera", city: "Mumbai" },
        items: [
          { sku: "C301", qty: 1 },
          { sku: "C302", qty: 3 },
        ],
        status: "Shipped",
      },
    ],
  });
});

// ── Error handler ───────────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  if (err.status === 401 || err.code === "invalid_token") {
    return res.status(401).json({
      error: "Unauthorized",
      message: err.message || "Invalid or missing Bearer token",
    });
  }
  console.error("[error]", err);
  res.status(500).json({ error: "Internal Server Error" });
});

// ── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`[etlpro-mock-api] listening on port ${PORT}`);
  console.log(`[etlpro-mock-api] health:    GET /health`);
  console.log(`[etlpro-mock-api] protected: GET /api/test/oauth-data`);
});
