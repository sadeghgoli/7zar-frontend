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


