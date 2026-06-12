import * as Sentry from "@sentry/react";

// Imported first in main.tsx so instrumentation is active before render.
Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN,
  environment: "demo",
  integrations: [Sentry.browserTracingIntegration()],
  // Demo setting: capture every transaction so traces always show up.
  tracesSampleRate: 1.0,
  // Attach sentry-trace/baggage headers to /api fetches so the browser
  // trace continues into the Express backend (distributed tracing).
  tracePropagationTargets: ["localhost", /^\/api/],
});
