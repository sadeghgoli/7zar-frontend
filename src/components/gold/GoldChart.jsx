"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useGoldPrice } from "@/hooks/useGoldPrice";
import { faNum } from "@/lib/format";

const W = 600;
const H = 240;
const PAD = 22;

const PERIODS = [
  { id: "daily", label: "روزانه" },
  { id: "weekly", label: "هفتگی" },
  { id: "monthly", label: "ماهانه" },
];

function extractSeries(payload) {
  const arr = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  return arr
    .map((item) => Number(item?.buyPrice ?? item?.price ?? item?.sellPrice))
    .filter((v) => Number.isFinite(v) && v > 0);
}

/**
 * Shared live gold chart.
 * Every page (home + /gold-price) renders this exact component, so the chart
 * is always fed by the real backend history (/api/gold-price/chart).
 *
 * `price` can be passed by a parent that already polls the live price; when it
 * is missing the component polls /api/gold-price/current itself.
 */
export default function GoldChart({ price = null, pollMs = 60000, className = "" }) {
  const hasExternal = Number.isFinite(price) && price > 0;
  const { price: ownPrice, loading: ownPriceLoading } = useGoldPrice({
    pollMs: hasExternal ? 0 : pollMs,
    enabled: !hasExternal,
  });
  const livePrice = hasExternal ? price : ownPrice;
  const livePriceLoading = hasExternal ? false : ownPriceLoading;

  const [period, setPeriod] = useState("daily");
  const [realSeries, setRealSeries] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hover, setHover] = useState(null);
  const plotRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const ctrl = new AbortController();
    setLoading(true);
    setRealSeries(null);
    setHover(null);

    (async () => {
      try {
        const res = await fetch(`/api/gold-price/chart?range=${period}`, {
          cache: "no-store",
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const values = extractSeries(data);
        if (!cancelled) setRealSeries(values);
      } catch (e) {
        if (!cancelled && e?.name !== "AbortError") setRealSeries([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [period]);

  const series = useMemo(() => {
    const base = realSeries ? realSeries.slice() : [];
    if (Number.isFinite(livePrice) && livePrice > 0) {
      if (base.length) base[base.length - 1] = livePrice;
      else base.push(livePrice);
    }
    return base;
  }, [realSeries, livePrice]);

  const hasSeries = series.length >= 2;
  const current = Number.isFinite(livePrice) && livePrice > 0 ? livePrice : series[series.length - 1] ?? null;
  const change = hasSeries && series[0] > 0 ? ((series[series.length - 1] - series[0]) / series[0]) * 100 : 0;

  const chart = useMemo(() => {
    if (!hasSeries) return null;
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;
    const points = series.map((v, i) => [
      (i / (series.length - 1)) * W,
      H - PAD - ((v - min) / span) * (H - PAD * 2),
    ]);
    let d = "";
    points.forEach(([x, y], i) => {
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return { points, linePath: d, areaPath: `${d}L${W} ${H}L0 ${H}Z`, min, max };
  }, [series, hasSeries]);

  const onMove = (e) => {
    const el = plotRef.current;
    if (!el || !chart) return;
    const rect = el.getBoundingClientRect();
    const fx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHover(Math.round(fx * (series.length - 1)));
  };

  const lastPoint = chart?.points[chart.points.length - 1];
  const hoverPoint = hover != null ? chart?.points[hover] : null;
  const dotPoint = hoverPoint || lastPoint;

  return (
    <div className={`chart-col ${className}`.trim()}>
      <div className="pr-lbl">یک گرم طلای آب‌شده (تومان)</div>
      <div className="pr-main">
        <span className="pr-num">
          {current != null ? (
            faNum(current)
          ) : livePriceLoading ? (
            <span
              className="inline-block h-5 w-28 rounded bg-current opacity-20 animate-pulse align-middle"
              role="status"
              aria-label="در حال دریافت قیمت"
            />
          ) : (
            "—"
          )}
        </span>
        {hasSeries && (
          <span className={`chg ${change >= 0 ? "up" : "dn"}`}>
            {change >= 0 ? "▲" : "▼"} {faNum(Math.abs(change).toFixed(2))}٪
          </span>
        )}
      </div>

      <div
        className="plot"
        ref={plotRef}
        aria-label="نمودار قیمت طلا"
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
      >
        {chart ? (
          <>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="gold-chart-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--gold)" stopOpacity=".32" />
                  <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke">
                {[1, 2, 3, 4].map((i) => (
                  <line key={i} x1="0" x2={W} y1={(H / 5) * i} y2={(H / 5) * i} />
                ))}
              </g>
              <path d={chart.areaPath} fill="url(#gold-chart-fill)" />
              <path
                d={chart.linePath}
                fill="none"
                stroke="var(--gold)"
                strokeWidth="2.2"
                strokeLinejoin="round"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <div
              className="vline"
              style={{ left: `${(dotPoint[0] / W) * 100}%`, opacity: hover != null ? 1 : 0 }}
            />
            <div
              className="dot"
              style={{ left: `${(dotPoint[0] / W) * 100}%`, top: `${(dotPoint[1] / H) * 100}%` }}
            />
            <div
              className="tip"
              style={{
                left: `${(dotPoint[0] / W) * 100}%`,
                top: `${(dotPoint[1] / H) * 100}%`,
                opacity: hover != null ? 1 : 0,
              }}
            >
              {hover != null ? `${faNum(series[hover])} تومان` : ""}
            </div>
          </>
        ) : (
          <div className="chart-empty">
            {loading ? "در حال دریافت نمودار..." : "هنوز داده‌ای برای نمودار ثبت نشده است"}
          </div>
        )}
      </div>

      {chart && (
        <div className="hilo">
          <span>
            بیشترین <b>{faNum(chart.max)}</b>
          </span>
          <span>
            کمترین <b>{faNum(chart.min)}</b>
          </span>
        </div>
      )}

      <div className="sz-seg small" role="tablist" aria-label="بازه‌ی نمودار">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={period === p.id}
            onClick={() => setPeriod(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
