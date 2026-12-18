"use client";
import { useEffect, useState } from "react";

function normalizePrice(v) {
  if (v == null) return NaN;
  const num = Number(String(v).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(num) && num > 0 ? num : NaN;
}

async function fetchJson(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { cache: "no-store", signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * One shared live-price poller for the whole page.
 * Every component using this hook subscribes to the same state, so the
 * browser never fires duplicate /api/gold-price requests for the same price
 * and the top bar, trade page, wallet, etc. always show the exact same number.
 *
 * Source: /api/gold-price/current (same backend price that updates every 300s).
 * While no price is available yet, it retries quickly (2s → 4s → 8s → 15s)
 * instead of waiting for the next 15s poll, so the price appears almost
 * instantly after a cold start.
 */
const DEFAULT_INTERVAL_MS = 15000;
const RETRY_DELAYS_MS = [2000, 4000, 8000, 15000];

const store = {
  price: null,
  changePercent: null,
  changeValue: null,
  timestamp: null,
  loading: true,
  subscribers: new Set(),
  timer: null,
  retryTimer: null,
  retryCount: 0,
  inflight: null,
  intervalMs: DEFAULT_INTERVAL_MS,
  lastFetchAt: 0,
};

function getSnapshot() {
  return {
    price: store.price,
    changePercent: store.changePercent,
    changeValue: store.changeValue,
    timestamp: store.timestamp,
    loading: store.loading,
  };
}

function notify() {
  const snapshot = getSnapshot();
  store.subscribers.forEach((fn) => fn(snapshot));
}

function clearRetry() {
  if (store.retryTimer) {
    clearTimeout(store.retryTimer);
    store.retryTimer = null;
  }
  store.retryCount = 0;
}

function scheduleRetry() {
  if (!store.subscribers.size || store.retryTimer) return;
  const delay = RETRY_DELAYS_MS[Math.min(store.retryCount, RETRY_DELAYS_MS.length - 1)];
  store.retryCount += 1;
  store.retryTimer = setTimeout(() => {
    store.retryTimer = null;
    if (store.subscribers.size) loadPrice();
  }, delay);
}

function applyPrice(candidate, data) {
  store.price = candidate;
  const cp = Number(data?.change_percent);
  if (data?.change_percent != null && Number.isFinite(cp)) store.changePercent = cp;
  const cv = Number(data?.change_value);
  if (data?.change_value != null && Number.isFinite(cv)) store.changeValue = cv;
  if (data?.timestamp) store.timestamp = data.timestamp;
}

async function loadPrice() {
  if (store.inflight) return store.inflight;

  store.inflight = (async () => {
    // 1) current price endpoint (same source as the top price bar)
    try {
      const data = await fetchJson("/api/gold-price/current");
      const candidate = normalizePrice(
        data?.price ?? data?.buyPrice ?? data?.sellPrice ?? data?.data?.price
      );
      if (Number.isFinite(candidate)) {
        applyPrice(candidate, data);
        store.loading = false;
        store.lastFetchAt = Date.now();
        clearRetry();
        notify();
        return;
      }
    } catch {
      /* try the chart fallback below when we still have no price */
    }

    // 2) fallback: last chart point, only when no price is known yet
    if (!Number.isFinite(store.price)) {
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
    }

    if (Number.isFinite(store.price)) {
      store.lastFetchAt = Date.now();
      store.loading = false;
      clearRetry();
    } else {
      store.loading = true;
      if (store.subscribers.size) scheduleRetry();
    }
    notify();
  })().finally(() => {
    store.inflight = null;
  });

  return store.inflight;
}

function startTimer(pollMs) {
  const interval = pollMs > 0 ? pollMs : DEFAULT_INTERVAL_MS;
  if (store.timer && store.intervalMs === interval) return;
  if (store.timer) clearInterval(store.timer);
  store.intervalMs = interval;
  store.timer = setInterval(loadPrice, interval);
}

function stopTimersIfIdle() {
  if (store.subscribers.size === 0) {
    if (store.timer) {
      clearInterval(store.timer);
      store.timer = null;
    }
    if (store.retryTimer) {
      clearTimeout(store.retryTimer);
      store.retryTimer = null;
    }
  }
}

export function useGoldPrice({ pollMs = DEFAULT_INTERVAL_MS, enabled = true } = {}) {
  const [state, setState] = useState(getSnapshot());

  useEffect(() => {
    if (!enabled) return;

    const subscriber = (snapshot) => setState(snapshot);
    store.subscribers.add(subscriber);
    setState(getSnapshot());

    const hasPrice = Number.isFinite(store.price);
    const isStale = Date.now() - store.lastFetchAt > store.intervalMs;
    if (!hasPrice || isStale) loadPrice();
    startTimer(pollMs);

    return () => {
      store.subscribers.delete(subscriber);
      stopTimersIfIdle();
    };
  }, [enabled, pollMs]);

  return state;
}
