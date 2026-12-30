import { timingSafeEqual } from "node:crypto";

// Capability token for the private price-analysis URL. It is validated on the
// server only (never bundled into client code). Set PRICE_ANALYSIS_TOKEN in the
// runtime environment to override it without rebuilding.
const DEFAULT_TOKEN = "67f28c1e8ffa98f8965048ebd0bafafada5b39af5c2c3a3b";

function getExpectedToken() {
  const fromEnv = process.env.PRICE_ANALYSIS_TOKEN;
  return String(fromEnv || DEFAULT_TOKEN).trim();
}

export function isValidPriceAnalysisToken(candidate) {
  if (typeof candidate !== "string" || !candidate) return false;
  const expected = getExpectedToken();
  if (!expected) return false;
  const a = Buffer.from(candidate, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}
