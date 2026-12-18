"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useGoldPrice } from "@/hooks/useGoldPrice";
import { useAuth, tradeHref } from "@/hooks/useAuth";
import { DEMO_PRICE, buildDemoSeries, fa2en, faNum, toFaDigits } from "@/lib/format";

const PERIODS = [
  { id: "h", label: "ساعتی", range: "daily" },
  { id: "d", label: "روزانه", range: "daily" },
  { id: "w", label: "هفتگی", range: "weekly" },
  { id: "m", label: "ماهانه", range: "monthly" },
];

const W = 600;
const H = 240;
const PAD = 22;

function formatGold(value) {
  if (!Number.isFinite(value) || value <= 0) return "";
  const rounded = Math.round(value * 10000) / 10000;
  return toFaDigits(rounded.toLocaleString("en-US", { maximumFractionDigits: 4 }))
    .replace(/,/g, "٬")
    .replace(".", "٫");
}

function extractSeries(payload) {
  const arr = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
  const vals = arr
    .map((item) => Number(item?.buyPrice ?? item?.price ?? item?.sellPrice))
    .filter((v) => Number.isFinite(v) && v > 0);
  return vals.length >= 2 ? vals : null;
}

export default function PriceTrade() {
  const router = useRouter();
  const loggedIn = useAuth();
  const { price: livePrice } = useGoldPrice({ pollMs: 30000 });

  const [period, setPeriod] = useState("d");
  const [realSeries, setRealSeries] = useState(null);
  const [mode, setMode] = useState("buy");
  const [gold, setGold] = useState("");
  const [toman, setToman] = useState("");
  const [err, setErr] = useState("");
  const [hover, setHover] = useState(null);

  const lastRef = useRef("g");
  const plotRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const ctrl = new AbortController();
    const cfg = PERIODS.find((p) => p.id === period) || PERIODS[1];
    setRealSeries(null);
    (async () => {
      try {
        const res = await fetch(`/api/gold-price/chart?range=${cfg.range}`, {
          cache: "no-store",
          signal: ctrl.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const real = extractSeries(data);
        if (!cancelled) setRealSeries(real);
      } catch (e) {
        if (!cancelled && e?.name !== "AbortError") setRealSeries(null);
      }
    })();
    return () => {
      cancelled = true;
      ctrl.abort();
    };
  }, [period]);

  const liveValid = Number.isFinite(livePrice) && livePrice > 0;

  const base = useMemo(
    () => (realSeries || buildDemoSeries(period, liveValid ? livePrice : DEMO_PRICE)),
    [realSeries, period, liveValid, livePrice]
  );

  const price = liveValid ? livePrice : base[base.length - 1] || DEMO_PRICE;
  const isDemo = !realSeries;

  const series = useMemo(() => {
    const copy = base.slice();
    if (liveValid && copy.length) copy[copy.length - 1] = price;
    return copy;
  }, [base, liveValid, price]);

  const first = series[0] || DEMO_PRICE;
  const change = ((price - first) / first) * 100;

  const chart = useMemo(() => {
    const min = Math.min(...series);
    const max = Math.max(...series);
    const span = max - min || 1;
    const points = series.map((v, i) => [
      (i / (series.length - 1 || 1)) * W,
      H - PAD - ((v - min) / span) * (H - PAD * 2),
    ]);
    let d = "";
    points.forEach(([x, y], i) => {
      d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    });
    return { points, linePath: d, areaPath: `${d}L${W} ${H}L0 ${H}Z`, min, max };
  }, [series]);

  /* keep the calculated field in sync with live price updates */
  useEffect(() => {
    if (lastRef.current === "g") {
      const g = parseFloat(fa2en(gold));
      setToman(Number.isFinite(g) && g > 0 ? faNum(Math.round(g * price)) : "");
    } else {
      const t = parseFloat(fa2en(toman));
      setGold(Number.isFinite(t) && t > 0 ? formatGold(t / price) : "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [price]);

  const onGoldInput = (e) => {
    lastRef.current = "g";
    setErr("");
    const raw = fa2en(e.target.value).replace(/[^0-9.]/g, "");
    const parts = raw.split(".");
    const clean = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : raw;
    setGold(toFaDigits(clean).replace(".", "٫"));
    const g = parseFloat(clean);
    setToman(Number.isFinite(g) && g > 0 ? faNum(Math.round(g * price)) : "");
  };

  const onTomanInput = (e) => {
    lastRef.current = "t";
    setErr("");
    const clean = fa2en(e.target.value).replace(/[^0-9]/g, "");
    setToman(clean ? faNum(Number(clean)) : "");
    const t = parseFloat(clean);
    setGold(Number.isFinite(t) && t > 0 ? formatGold(t / price) : "");
  };

  const setChip = (g) => {
    lastRef.current = "g";
    setErr("");
    setGold(faNum(g));
    setToman(faNum(Math.round(g * price)));
  };

  const onMove = (e) => {
    const el = plotRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setHover(Math.round(fx * (series.length - 1)));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const g = parseFloat(fa2en(gold));
    if (!(g > 0)) {
      setErr("مقدار طلا یا مبلغ را وارد کنید.");
      return;
    }
    setErr("");
    router.push(tradeHref(loggedIn));
  };

  const lastPoint = chart.points[chart.points.length - 1] || [W, H / 2];
  const hoverPoint = hover != null ? chart.points[hover] : null;
  const dotPoint = hoverPoint || lastPoint;

  return (
    <section className="sec" id="price">
      <div className="box market">
        <form className="sz-card trade" id="trade" noValidate onSubmit={onSubmit}>
          <div className="sz-seg" role="tablist" aria-label="نوع معامله">
            <button type="button" role="tab" aria-selected={mode === "buy"} onClick={() => setMode("buy")}>
              خرید
            </button>
            <button type="button" role="tab" aria-selected={mode === "sell"} onClick={() => setMode("sell")}>
              فروش
            </button>
          </div>

          <label className="fld" htmlFor="in-g">
            مقدار طلا
            <span className="inp">
              <input
                id="in-g"
                inputMode="decimal"
                autoComplete="off"
                placeholder="۰"
                value={gold}
                onChange={onGoldInput}
              />
              <span>گرم</span>
            </span>
          </label>

          <div className="chips" aria-label="مقدارهای پیشنهادی">
            {[1, 5, 10].map((g) => (
              <button key={g} type="button" onClick={() => setChip(g)}>
                {faNum(g)} گرم
              </button>
            ))}
          </div>

          <label className="fld" htmlFor="in-t">
            مبلغ
            <span className="inp">
              <input
                id="in-t"
                inputMode="numeric"
                autoComplete="off"
                placeholder="۰"
                value={toman}
                onChange={onTomanInput}
              />
              <span>تومان</span>
            </span>
          </label>

          <div className="note">
            <span>قیمت هر گرم</span>
            <b>{faNum(price)} تومان</b>
          </div>
          <p className="err" role="status">
            {err}
          </p>
          <button className="sz-btn sz-btn-dark sz-btn-wide" type="submit">
            {mode === "buy" ? "خرید طلا" : "فروش طلا"}
          </button>
        </form>

        <div className="chart-col">
          <div className="pr-lbl">یک گرم طلای آب‌شده (تومان)</div>
          <div className="pr-main">
            <span className="pr-num">{faNum(price)}</span>
            <span className={`chg ${change >= 0 ? "up" : "dn"}`}>
              {change >= 0 ? "▲" : "▼"} {faNum(Math.abs(change).toFixed(2))}٪
            </span>
          </div>

          <div
            className="plot"
            id="plot"
            ref={plotRef}
            aria-label="نمودار قیمت طلا"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          >
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--gold)" stopOpacity=".32" />
                  <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <g stroke="var(--line)" strokeWidth="1" vectorEffect="non-scaling-stroke">
                {[1, 2, 3, 4].map((i) => (
                  <line key={i} x1="0" x2={W} y1={(H / 5) * i} y2={(H / 5) * i} />
                ))}
              </g>
              <path d={chart.areaPath} fill="url(#gfill)" />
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
          </div>

          <div className="hilo">
            <span>
              بیشترین <b>{faNum(chart.max)}</b>
            </span>
            <span>
              کمترین <b>{faNum(chart.min)}</b>
            </span>
          </div>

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
          <p className="sample" style={{ alignSelf: "center", margin: 0 }}>
            {isDemo ? "قیمت‌های این بخش نمونه است" : "قیمت‌ها از داده‌های زنده‌ی سون زر"}
          </p>
        </div>
      </div>
    </section>
  );
}
