"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SYMBOL = "IR_GOLD_18K";
const SUPPORTED_RESOLUTIONS = ["1", "5", "15", "30", "60", "240", "1D"];
const HISTORY_LIMIT = 10000;
const LIVE_REFRESH_MS = 5000;

let tvScriptPromise = null;

function loadTradingViewScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("Window is not available"));
  if (window.TradingView?.widget) return Promise.resolve();
  if (tvScriptPromise) return tvScriptPromise;

  tvScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "/charting_library/charting_library.js";
    script.async = true;
    script.onload = () => {
      if (window.TradingView?.widget) resolve();
      else {
        tvScriptPromise = null;
        reject(new Error("TradingView library is not available"));
      }
    };
    script.onerror = () => {
      tvScriptPromise = null;
      script.remove();
      reject(new Error("Failed to load TradingView library"));
    };
    document.head.appendChild(script);
  });

  return tvScriptPromise;
}

function toPrice(raw) {
  if (raw == null) return null;
  const num = Number(String(raw).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(num) && num > 0 ? num : null;
}

function resolutionToMs(resolution) {
  const value = String(resolution || "1").toUpperCase();
  if (/^\d+$/.test(value)) return Number(value) * 60 * 1000;
  const match = value.match(/^(\d*)([DWM])$/);
  if (match) {
    const count = match[1] ? Number(match[1]) : 1;
    const unit =
      match[2] === "D" ? 86400000 : match[2] === "W" ? 7 * 86400000 : 30 * 86400000;
    return count * unit;
  }
  return 60 * 1000;
}

function aggregateBars(samples, resolution) {
  const bucketMs = resolutionToMs(resolution);
  const buckets = new Map();

  for (const sample of samples) {
    if (!sample || !Number.isFinite(sample.time) || !Number.isFinite(sample.price)) continue;
    const bucketTime = Math.floor(sample.time / bucketMs) * bucketMs;
    const price = Math.round(sample.price);
    const bar = buckets.get(bucketTime);
    if (!bar) {
      buckets.set(bucketTime, {
        time: bucketTime,
        open: price,
        high: price,
        low: price,
        close: price,
        volume: 0,
      });
    } else {
      bar.high = Math.max(bar.high, price);
      bar.low = Math.min(bar.low, price);
      bar.close = price;
    }
  }

  return Array.from(buckets.values()).sort((a, b) => a.time - b.time);
}

async function fetchJson(url, timeoutMs = 10000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { cache: "no-store", signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

class GoldDatafeed {
  constructor() {
    this._samples = null;
    this._samplesAt = 0;
    this._samplesPromise = null;
    this._latestPrice = null;
    this._subs = new Map();
    this._lastBars = new Map();
  }

  onReady(callback) {
    setTimeout(() => {
      callback({
        supports_search: false,
        supports_group_request: false,
        supports_marks: false,
        supports_timescale_marks: false,
        supports_time: true,
        supported_resolutions: SUPPORTED_RESOLUTIONS,
        exchanges: [],
        symbols_types: [],
      });
    }, 0);
  }

  searchSymbols(userInput, exchange, symbolType, onResult) {
    onResult([]);
  }

  resolveSymbol(symbolName, onResolve, onError) {
    const symbolInfo = {
      name: "طلای ۱۸ عیار",
      ticker: SYMBOL,
      full_name: SYMBOL,
      description: "طلای ۱۸ عیار (تومان)",
      type: "commodity",
      session: "24x7",
      session_display: "24x7",
      timezone: "Asia/Tehran",
      exchange: "SONZAR",
      listed_exchange: "SONZAR",
      minmov: 1,
      pricescale: 1,
      has_intraday: true,
      intraday_multipliers: ["1", "5", "15", "30", "60", "240"],
      has_daily: true,
      has_weekly_and_monthly: false,
      supported_resolutions: SUPPORTED_RESOLUTIONS,
      format: "price",
      data_status: "streaming",
    };

    setTimeout(() => onResolve(symbolInfo), 0);
  }

  async _loadSamples(force = false) {
    const now = Date.now();
    if (!force && this._samples && now - this._samplesAt < 30000) {
      return this._samples;
    }
    if (this._samplesPromise) return this._samplesPromise;

    this._samplesPromise = (async () => {
      try {
        const payload = await fetchJson(`/api/gold-price/history?limit=${HISTORY_LIMIT}`);
        const rows = Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload)
            ? payload
            : [];
        const samples = rows
          .map((row) => {
            const time = new Date(row?.timestamp).getTime();
            const price = toPrice(row?.buyPrice ?? row?.sellPrice);
            return Number.isFinite(time) && price != null ? { time, price } : null;
          })
          .filter(Boolean)
          .sort((a, b) => a.time - b.time);

        this._samples = samples;
        this._samplesAt = Date.now();
        if (samples.length && this._latestPrice == null) {
          this._latestPrice = Math.round(samples[samples.length - 1].price);
        }
        return samples;
      } catch (error) {
        if (this._samples) return this._samples;
        throw error;
      } finally {
        this._samplesPromise = null;
      }
    })();

    return this._samplesPromise;
  }

  async _fetchCurrentPrice() {
    try {
      const payload = await fetchJson("/api/gold-price/current");
      const data = payload?.data || payload;
      return toPrice(data?.price ?? data?.buyPrice);
    } catch {
      return null;
    }
  }

  async getBars(symbolInfo, resolution, periodParams, onResult, onError) {
    try {
      let samples = await this._loadSamples();

      // If the database has no recorded history yet, fall back to the live price
      // so the chart still renders a first candle.
      if (!samples.length) {
        const live = this._latestPrice ?? (await this._fetchCurrentPrice());
        if (live != null) {
          this._latestPrice = live;
          samples = [{ time: Date.now(), price: live }];
        }
      }

      if (!samples.length) {
        onResult([], { noData: true });
        return;
      }

      const resKey = String(resolution);
      const allBars = aggregateBars(samples, resKey);
      const fromMs = Number(periodParams?.from) * 1000;
      const toMs = Number(periodParams?.to) * 1000;
      const bars = allBars.filter(
        (bar) =>
          (!Number.isFinite(fromMs) || bar.time >= fromMs) &&
          (!Number.isFinite(toMs) || bar.time < toMs),
      );

      if (!bars.length) {
        onResult([], { noData: true });
        return;
      }

      if (periodParams?.firstDataRequest || !this._lastBars.has(resKey)) {
        this._lastBars.set(resKey, bars[bars.length - 1]);
      }
      onResult(
        bars.map((bar) => ({ ...bar })),
        { noData: false },
      );
    } catch (error) {
      onError?.(error?.message || "خطا در دریافت داده‌های نمودار");
    }
  }

  subscribeBars(symbolInfo, resolution, onTick, listenerGuid) {
    this.unsubscribeBars(listenerGuid);
    const resKey = String(resolution);
    const entry = {
      onTick,
      resolution: resKey,
      timer: null,
      state: null,
      lastKey: null,
      lastBar: this._lastBars.get(resKey) || null,
    };
    this._subs.set(listenerGuid, entry);

    if (this._latestPrice != null) {
      this._applyPrice(entry, this._latestPrice);
    } else {
      this._fetchCurrentPrice().then((price) => {
        if (price != null) this.pushPrice(price);
      });
    }

    // Re-emit the latest known price periodically so a new candle starts on
    // bucket boundaries even if the price itself has not changed.
    entry.timer = setInterval(() => {
      if (this._latestPrice != null) this._applyPrice(entry, this._latestPrice);
    }, LIVE_REFRESH_MS);
  }

  unsubscribeBars(listenerGuid) {
    const entry = this._subs.get(listenerGuid);
    if (entry?.timer) clearInterval(entry.timer);
    this._subs.delete(listenerGuid);
  }

  pushPrice(rawPrice) {
    const price = toPrice(rawPrice);
    if (price == null) return;
    this._latestPrice = price;
    this._subs.forEach((entry) => this._applyPrice(entry, price));
  }

  _applyPrice(entry, rawPrice) {
    const resolution = entry.resolution;
    const bucketMs = resolutionToMs(resolution);
    const price = Math.round(rawPrice);
    const barTime = Math.floor(Date.now() / bucketMs) * bucketMs;

    let state = entry.state;
    if (!state) {
      const last = entry.lastBar;
      state =
        last && last.time === barTime
          ? { ...last }
          : {
              time: barTime,
              open: last ? last.close : price,
              high: last ? Math.max(last.close, price) : price,
              low: last ? Math.min(last.close, price) : price,
              close: price,
              volume: 0,
            };
    }

    if (barTime > state.time) {
      state = {
        time: barTime,
        open: state.close,
        high: Math.max(state.close, price),
        low: Math.min(state.close, price),
        close: price,
        volume: 0,
      };
    } else if (barTime === state.time) {
      state = {
        ...state,
        close: price,
        high: Math.max(state.high, price),
        low: Math.min(state.low, price),
      };
    } else {
      // Current clock is behind the last bar (e.g. server/client clock skew).
      return;
    }

    entry.state = state;
    const key = `${state.time}:${state.close}:${state.high}:${state.low}`;
    if (entry.lastKey === key) return;
    entry.lastKey = key;
    entry.onTick({ ...state });
  }

  getServerTime(callback) {
    callback(Math.floor(Date.now() / 1000));
  }

  destroy() {
    this._subs.forEach((entry) => {
      if (entry.timer) clearInterval(entry.timer);
    });
    this._subs.clear();
    this._lastBars.clear();
  }
}

function alphaColor(color, alpha) {
  const value = String(color || "").trim();
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  const rgb = value.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const parts = rgb[1].split(",").map((part) => Number(part.trim()));
    if (parts.length >= 3 && parts.slice(0, 3).every(Number.isFinite)) {
      return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
    }
  }
  return `rgba(128, 128, 128, ${alpha})`;
}

function readThemeColors(isDark) {
  const styles = getComputedStyle(document.documentElement);
  const pick = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;

  return {
    card: pick("--card", isDark ? "#1c1a14" : "#ffffff"),
    field: pick("--field", isDark ? "#16150f" : "#faf9f6"),
    fg: pick("--fg", isDark ? "#f5f0e3" : "#17150f"),
    muted: pick("--muted", isDark ? "#a59d88" : "#6b6657"),
    gold: pick("--gold", isDark ? "#e6b64f" : "#a8760f"),
    up: pick("--ok", isDark ? "#4cc784" : "#1f9d55"),
    down: pick("--down", isDark ? "#ff7a8c" : "#d23f58"),
  };
}

function buildOverrides(colors) {
  const grid = alphaColor(colors.muted, 0.14);
  return {
    "paneProperties.background": colors.card,
    "paneProperties.backgroundType": "solid",
    "paneProperties.vertGridProperties.color": grid,
    "paneProperties.horzGridProperties.color": grid,
    "paneProperties.crossHairProperties.color": alphaColor(colors.muted, 0.6),
    "paneProperties.crossHairProperties.width": 1,
    "paneProperties.crossHairProperties.style": 2,
    "paneProperties.legendProperties.showLegend": true,
    "paneProperties.legendProperties.showBarChange": true,
    "paneProperties.legendProperties.showVolume": false,
    "paneProperties.legendProperties.showStudyTitles": true,
    "paneProperties.legendProperties.showStudyValues": true,
    "paneProperties.legendProperties.showSeriesTitle": true,
    "paneProperties.legendProperties.showSeriesOHLC": true,
    "paneProperties.topMargin": 10,
    "paneProperties.bottomMargin": 10,
    "scalesProperties.textColor": colors.muted,
    "scalesProperties.lineColor": alphaColor(colors.muted, 0.22),
    "scalesProperties.fontSize": 12,
    "mainSeriesProperties.style": 1,
    "mainSeriesProperties.candleStyle.upColor": colors.up,
    "mainSeriesProperties.candleStyle.downColor": colors.down,
    "mainSeriesProperties.candleStyle.borderUpColor": colors.up,
    "mainSeriesProperties.candleStyle.borderDownColor": colors.down,
    "mainSeriesProperties.candleStyle.wickUpColor": colors.up,
    "mainSeriesProperties.candleStyle.wickDownColor": colors.down,
    "mainSeriesProperties.priceLineColor": colors.gold,
    "mainSeriesProperties.priceLineWidth": 1,
  };
}

function readThemeName() {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark") return "dark";
  if (attr === "light") return "light";
  return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
}

function readNarrowScreen() {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.("(max-width: 767px)")?.matches);
}

export default function TradingViewGoldChart({ livePrice = null }) {
  const containerRef = useRef(null);
  const widgetRef = useRef(null);
  const datafeedRef = useRef(null);
  const [theme, setTheme] = useState(() =>
    typeof document === "undefined" ? "light" : readThemeName(),
  );
  const [narrow, setNarrow] = useState(readNarrowScreen);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const media = window.matchMedia?.("(max-width: 767px)");
    const sync = () => setNarrow(readNarrowScreen());
    sync();
    media?.addEventListener?.("change", sync);
    window.addEventListener("resize", sync);
    return () => {
      media?.removeEventListener?.("change", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => {
    const syncTheme = () => setTheme(readThemeName());
    syncTheme();

    const onThemeEvent = () => requestAnimationFrame(syncTheme);
    window.addEventListener("sz-theme", onThemeEvent);

    const media = window.matchMedia?.("(prefers-color-scheme: dark)");
    media?.addEventListener?.("change", onThemeEvent);

    const observer = new MutationObserver(onThemeEvent);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      window.removeEventListener("sz-theme", onThemeEvent);
      media?.removeEventListener?.("change", onThemeEvent);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (livePrice == null) return;
    datafeedRef.current?.pushPrice(livePrice);
  }, [livePrice]);

  useEffect(() => {
    let cancelled = false;
    let readyTimer = null;
    const container = containerRef.current;
    if (!container) return undefined;

    setStatus("loading");

    (async () => {
      try {
        await loadTradingViewScript();
        if (cancelled) return;
        if (!window.TradingView?.widget) throw new Error("TradingView widget is unavailable");

        container.innerHTML = "";
        const isDark = theme === "dark";
        const hideDrawingToolbar = narrow || readNarrowScreen();
        const colors = readThemeColors(isDark);
        const datafeed = new GoldDatafeed();
        datafeedRef.current = datafeed;

        const widget = new window.TradingView.widget({
          container,
          library_path: "/charting_library/",
          symbol: SYMBOL,
          interval: "15",
          datafeed,
          locale: "fa",
          timezone: "Asia/Tehran",
          theme: isDark ? "Dark" : "Light",
          autosize: true,
          fullscreen: false,
          withdateranges: true,
          // On phones the 56px drawing rail would eat a third of the plot, so
          // hide it by default there (the library has no hide_side_toolbar
          // option; this feature flag is its supported way to start collapsed).
          enabled_features: hideDrawingToolbar ? ["hide_left_toolbar_by_default"] : [],
          allow_symbol_change: false,
          save_image: false,
          toolbar_bg: colors.card,
          loading_screen: {
            backgroundColor: colors.card,
            foregroundColor: colors.gold,
          },
          custom_css_url: "/charting_library/sz-theme.css",
          custom_font_family: "'Vazirmatn', Tahoma, sans-serif",
          overrides: buildOverrides(colors),
          disabled_features: [
            // Prevent TV from restoring persisted chart properties that would
            // otherwise override our light/dark theme colors on later visits.
            "use_localstorage_for_settings",
            "header_symbol_search",
            "symbol_search_hot_key",
            "header_compare",
            "display_market_status",
            "header_screenshot",
            "header_interval_dialog_button",
            "show_interval_dialog_on_key_press",
            "create_volume_indicator_by_default",
            "study_templates",
          ],
        });

        widget.onChartReady(() => {
          if (readyTimer) clearTimeout(readyTimer);
          if (!cancelled) setStatus("ready");
        });

        // Safety net: never leave the loading overlay on top of a rendered chart.
        readyTimer = setTimeout(() => {
          if (!cancelled) setStatus((s) => (s === "loading" ? "ready" : s));
        }, 15000);
        widgetRef.current = widget;
        if (livePrice != null) datafeed.pushPrice(livePrice);
      } catch (error) {
        console.error("TradingView chart init failed:", error);
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
      if (readyTimer) clearTimeout(readyTimer);
      try {
        datafeedRef.current?.destroy();
      } catch {}
      datafeedRef.current = null;
      try {
        widgetRef.current?.remove?.();
      } catch {}
      widgetRef.current = null;
      if (containerRef.current) containerRef.current.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, attempt, narrow]);

  const retry = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  return (
    <div className="sz-tv-wrap" dir="ltr">
      <div ref={containerRef} className="sz-tv-host" />
      {status === "loading" && (
        <div className="sz-tv-overlay" role="status">
          <span className="sz-tv-spinner" aria-hidden="true" />
          <span>در حال آماده‌سازی نمودار تحلیل قیمت...</span>
        </div>
      )}
      {status === "error" && (
        <div className="sz-tv-overlay" role="alert">
          <span>بارگذاری نمودار تحلیل قیمت با خطا مواجه شد.</span>
          <button type="button" className="sz-tv-retry" onClick={retry}>
            تلاش مجدد
          </button>
        </div>
      )}
    </div>
  );
}
