"use client";

import { FaSpinner } from "react-icons/fa";
import { faNum } from "@/lib/format";

/** Small animated placeholder used while live prices load. */
export function Skeleton({ className = "" }) {
  return (
    <span
      className={`inline-block animate-pulse rounded-md bg-slate-200/80 ${className}`}
      aria-hidden="true"
    />
  );
}

/**
 * Displays a Toman price with a built-in loader/skeleton.
 * - While loading and no value is available: shows a pulsing skeleton + spinner.
 * - When a value exists but a refresh is in flight: keeps showing the value.
 */
export default function PriceValue({
  value,
  loading = false,
  unit = "تومان",
  className = "",
  skeletonClassName = "h-5 w-24",
  spinnerClassName = "text-[#b47d27]",
  showSpinner = true,
}) {
  const num = Number(value);
  const valid = Number.isFinite(num) && num > 0;

  if (loading && !valid) {
    return (
      <span
        className={`inline-flex items-center gap-2 align-middle ${className}`}
        role="status"
        aria-live="polite"
        aria-label="در حال دریافت قیمت"
      >
        <span className={`inline-block animate-pulse rounded-md bg-slate-200/80 ${skeletonClassName}`} />
        {showSpinner && <FaSpinner className={`animate-spin text-xs ${spinnerClassName}`} />}
      </span>
    );
  }

  if (!valid) {
    return <span className={className}>—{unit ? ` ${unit}` : ""}</span>;
  }

  return (
    <span className={className}>
      {faNum(Math.round(num))}
      {unit ? ` ${unit}` : ""}
    </span>
  );
}
