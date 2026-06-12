// Sentry must initialize before Express is imported so that
// http/express auto-instrumentation can hook the modules.
// Loaded via: node --import ./instrument.mjs server.mjs
import "dotenv/config";
import * as Sentry from "@sentry/node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: "demo",
  // Demo setting: capture every transaction so traces always show up.
  tracesSampleRate: 1.0,
});
