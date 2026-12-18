"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useGoldPrice } from "@/hooks/useGoldPrice";
import { useAuth, tradeHref } from "@/hooks/useAuth";
import GoldChart from "@/components/gold/GoldChart";
import { fa2en, faNum, toFaDigits } from "@/lib/format";

function formatGold(value) {
  if (!Number.isFinite(value) || value <= 0) return "";
  const rounded = Math.round(value * 10000) / 10000;
  return toFaDigits(rounded.toLocaleString("en-US", { maximumFractionDigits: 4 }))
    .replace(/,/g, "٬")
    .replace(".", "٫");
}

export default function PriceTrade() {
  const router = useRouter();
  const loggedIn = useAuth();
  const { price: livePrice, loading: priceLoading } = useGoldPrice({ pollMs: 30000 });

  const [mode, setMode] = useState("buy");
  const [gold, setGold] = useState("");
  const [toman, setToman] = useState("");
  const [err, setErr] = useState("");

  const lastRef = useRef("g");

  const price = Number.isFinite(livePrice) && livePrice > 0 ? livePrice : null;

  /* keep the calculated field in sync with live price updates */
  useEffect(() => {
    if (!price) return;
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
    setToman(price && Number.isFinite(g) && g > 0 ? faNum(Math.round(g * price)) : "");
  };

  const onTomanInput = (e) => {
    lastRef.current = "t";
    setErr("");
    const clean = fa2en(e.target.value).replace(/[^0-9]/g, "");
    setToman(clean ? faNum(Number(clean)) : "");
    const t = parseFloat(clean);
    setGold(price && Number.isFinite(t) && t > 0 ? formatGold(t / price) : "");
  };

  const setChip = (g) => {
    lastRef.current = "g";
    setErr("");
    setGold(faNum(g));
    setToman(price ? faNum(Math.round(g * price)) : "");
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!price) {
      setErr("قیمت لحظه‌ای در دسترس نیست. لطفاً چند لحظه بعد دوباره تلاش کنید.");
      return;
    }
    const g = parseFloat(fa2en(gold));
    if (!(g > 0)) {
      setErr("مقدار طلا یا مبلغ را وارد کنید.");
      return;
    }
    setErr("");
    router.push(tradeHref(loggedIn));
  };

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
            <b>
              {price != null ? (
                `${faNum(price)} تومان`
              ) : priceLoading ? (
                <span className="inline-flex items-center gap-2" role="status" aria-label="در حال دریافت قیمت">
                  <span className="inline-block h-3 w-20 rounded bg-current opacity-20 animate-pulse" />
                  <span>در حال دریافت...</span>
                </span>
              ) : (
                "در دسترس نیست"
              )}
            </b>
          </div>
          <p className="err" role="status">
            {err}
          </p>
          <button className="sz-btn sz-btn-dark sz-btn-wide" type="submit">
            {mode === "buy" ? "خرید طلا" : "فروش طلا"}
          </button>
        </form>

        <GoldChart price={price} pollMs={60000} />
      </div>
    </section>
  );
}
