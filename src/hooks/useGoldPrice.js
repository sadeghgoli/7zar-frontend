"use client";
import { useEffect, useState } from "react";

function normalizePrice(v) {
  if (v == null) return NaN;
  const num = Number(String(v).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(num) && num > 0 ? num : NaN;
}

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * One shared live-price poller for the whole page.
 * Every component using this hook subscribes to the same state, so the
 * browser never fires duplicate /api/gold-price requests for the same price.
 * Source: /api/gold-price/current → latest point of /api/gold-price/chart.
 */
const store = {
  price: null,
  changePercent: null,
  loading: true,
  subscribers: new Set(),
  timer: null,
  inflight: null,
  intervalMs: 30000,
};

function notify() {
  const snapshot = { price: store.price, changePercent: store.changePercent, loading: store.loading };
  store.subscribers.forEach((fn) => fn(snapshot));
}

async function loadPrice() {
  if (store.inflight) return store.inflight;

  store.inflight = (async () => {
    // 1) current price endpoint
    try {
      const data = await fetchJson("/api/gold-price/current");
      const candidate = normalizePrice(
        data?.buyPrice ?? data?.sellPrice ?? data?.price ?? data?.data?.price
      );
      if (Number.isFinite(candidate)) {
        store.price = candidate;
        const cp = Number(data?.change_percent);
        if (Number.isFinite(cp)) store.changePercent = cp;
        store.loading = false;
        notify();
        return;
      }
    } catch {
      /* try the chart fallback below */
    }

    // 2) fallback: last chart point for today
    try {
      const arr = await fetchJson("/api/gold-price/chart?range=daily");
      const points = Array.isArray(arr) ? arr : Array.isArray(arr?.data) ? arr.data : [];
      for (let i = points.length - 1; i >= 0; i--) {
        const candidate = normalizePrice(
          points[i]?.buyPrice ?? points[i]?.sellPrice ?? points[i]?.price
        );
        if (Number.isFinite(candidate)) {
          store.price = candidate;
          break;
        }
      }
    } catch {
      /* keep the last known price */
    }

    store.loading = false;
    notify();
  })().finally(() => {
    store.inflight = null;
  });

  return store.inflight;
}

function startTimer(pollMs) {
  const interval = pollMs > 0 ? pollMs : 30000;
  if (store.timer && store.intervalMs === interval) return;
  if (store.timer) clearInterval(store.timer);
  store.intervalMs = interval;
  store.timer = setInterval(loadPrice, interval);
}

function stopTimerIfIdle() {
  if (store.subscribers.size === 0 && store.timer) {
    clearInterval(store.timer);
    store.timer = null;
  }
}

export function useGoldPrice({ pollMs = 30000, enabled = true } = {}) {
  const [state, setState] = useState({
    price: store.price,
    changePercent: store.changePercent,
    loading: store.loading,
  });

  useEffect(() => {
    if (!enabled) return;

    const subscriber = (snapshot) => setState(snapshot);
    store.subscribers.add(subscriber);
    setState({ price: store.price, changePercent: store.changePercent, loading: store.loading });

    if (store.price == null) loadPrice();
    startTimer(pollMs);

    return () => {
      store.subscribers.delete(subscriber);
      stopTimerIfIdle();
    };
  }, [enabled, pollMs]);

  return state;
}
