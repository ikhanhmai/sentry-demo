// Local dev entry. Sentry is initialized by instrument.mjs via:
// node --import ./instrument.mjs server.mjs
import { app } from "./app.mjs";

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`sentry-demo server listening on http://localhost:${PORT}`);
});
