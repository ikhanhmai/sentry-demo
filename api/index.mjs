// Vercel serverless entry for all /api/* routes (see vercel.json rewrite).
// Import order matters: instrument.mjs initializes Sentry before the
// Express app module is evaluated.
import "../server/instrument.mjs";
import { app } from "../server/app.mjs";

export default app;
