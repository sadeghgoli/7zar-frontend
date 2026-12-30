"use client";

import { BsCoin } from "react-icons/bs";
import { FaArrowDown, FaArrowUp } from "react-icons/fa";
import { useGoldPrice } from "@/hooks/useGoldPrice";
import { faNum } from "@/lib/format";
import TradingViewGoldChart from "@/components/gold/TradingViewGoldChart";

function formatUpdatedAt(timestamp) {
  if (!timestamp) return "";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(date);
  } catch {
    return "";
  }
}

export default function PriceAnalysisPage() {
  const { price, changePercent, timestamp, loading } = useGoldPrice({ pollMs: 15000 });

  const numericPrice = Number(price);
  const hasPrice = Number.isFinite(numericPrice) && numericPrice > 0;
  const numericChange = Number(changePercent);
  const hasChange = changePercent != null && Number.isFinite(numericChange);
  const isUp = hasChange && numericChange >= 0;
  const updatedAt = formatUpdatedAt(timestamp);

  return (
    <div className="sz-analysis">
      <div className="sz-analysis-head">
        <div>
          <span className="sz-analysis-kicker">
            <BsCoin />
            تحلیل تکنیکال
          </span>
          <h1 className="sz-analysis-title">تحلیل قیمت طلا</h1>
          <p className="sz-analysis-sub">
            نمودار قیمت لحظه‌ای طلای ۱۸ عیار همراه با ابزارهای تحلیل تکنیکال
          </p>
        </div>
      </div>

      <div className="sz-analysis-quote">
        <div>
          <span className="sz-analysis-quote-label">قیمت لحظه‌ای طلای ۱۸ عیار (تومان)</span>
          <div className="sz-analysis-price-row">
            <strong className="sz-analysis-price">
              {hasPrice ? faNum(Math.round(numericPrice)) : loading ? "..." : "—"}
            </strong>
            {hasPrice && <span className="sz-analysis-unit">تومان</span>}
            {hasPrice && hasChange && (
              <span className={`sz-analysis-chg ${isUp ? "is-up" : "is-down"}`}>
                {isUp ? <FaArrowUp size={11} /> : <FaArrowDown size={11} />}
                {faNum(Math.abs(numericChange).toFixed(2))}٪
              </span>
            )}
          </div>
        </div>

        <div className="sz-analysis-meta">
          <span className={`sz-analysis-live ${loading ? "is-loading" : ""}`}>
            <i aria-hidden="true" />
            {loading ? "در حال دریافت قیمت..." : "به‌روزرسانی زنده"}
          </span>
          {updatedAt && <span>آخرین به‌روزرسانی: {updatedAt}</span>}
        </div>
      </div>

      <div className="sz-analysis-chart">
        <div className="sz-analysis-chart-head">
          <h2>نمودار قیمت طلای ۱۸ عیار</h2>
          <span>تایم‌فریم و ابزارهای تحلیل قابل تغییر است</span>
        </div>
        <TradingViewGoldChart livePrice={hasPrice ? numericPrice : null} />
      </div>

      <p className="sz-analysis-note">
        داده‌های نمودار از تاریخچه قیمت ثبت‌شده سون زر خوانده می‌شود و قیمت لحظه‌ای به‌صورت خودکار روی آخرین کندل اعمال می‌شود.
      </p>
    </div>
  );
}
