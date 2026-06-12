import * as Sentry from "@sentry/node";
import express from "express";
import { playersRouter } from "./routes/players-routes.mjs";

// App factory shared by local dev (server.mjs) and Vercel (api/index.mjs).
// Sentry must already be initialized before this module is evaluated.
export const app = express();

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "sentry-demo-server" });
});

app.use("/api/players", playersRouter);

// JSON 404 for unknown API routes (instead of Express's HTML default).
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Sentry error handler must come after all routes.
Sentry.setupExpressErrorHandler(app);

// Final JSON error fallback so clients never get an HTML error page.
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  console.error(err);
  if (res.headersSent) return;
  res.status(500).json({ error: "Internal server error" });
});
