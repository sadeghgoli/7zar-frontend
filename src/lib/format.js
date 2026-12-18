export const DEMO_PRICE = 24422300;

export function toFaDigits(input) {
  return String(input).replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
}

export function faNum(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";
  try {
    return num.toLocaleString("fa-IR");
  } catch {
    return toFaDigits(Math.round(num).toLocaleString("en-US"));
  }
}

export function fa2en(input) {
  return String(input)
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/[٫]/g, ".")
    .replace(/[٬,\s]/g, "");
}

export function mulberry32(seed) {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic synthetic price series around `basePrice`, used only when the
 * backend has no real chart points yet. Mirrors the design mock-up's generator.
 */
export function buildDemoSeries(period, basePrice = DEMO_PRICE) {
  const cfg = {
    h: { n: 60, v: 0.0012 },
    d: { n: 96, v: 0.0018 },
    w: { n: 84, v: 0.0045 },
    m: { n: 60, v: 0.009 },
  };
  const order = { h: 0, d: 1, w: 2, m: 3 };
  const c = cfg[period] || cfg.d;
  const r = mulberry32(11 + order[period] * 5);
  let v = 0;
  const a = [];
  for (let i = 0; i < c.n; i++) {
    v += (r() - 0.5) * c.v * 2 + (r() - 0.5) * c.v * 0.4;
    a.push(v);
  }
  const last = a[a.length - 1];
  return a.map((x) => Math.max(1000, Math.round(basePrice * (1 + (x - last)))));
}
