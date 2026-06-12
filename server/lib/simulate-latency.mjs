// Simulated I/O latency so spans have visible, realistic durations
// in the Sentry trace waterfall.
export function simulateLatency(minMs, maxMs) {
  const delay = minMs + Math.random() * (maxMs - minMs);
  return new Promise((resolve) => setTimeout(resolve, delay));
}
