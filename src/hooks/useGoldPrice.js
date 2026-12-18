"use client";
import { useCallback, useEffect, useRef, useState } from "react";

function normalizePrice(v) {
  if (v == null) return NaN;
  const num = Number(String(v).replace(/[^0-9.-]/g, ""));
  return Number.isFinite(num) && num > 0 ? num : NaN;
}

async function fetchJson(url, signal) {
  const res = await fetch(url, { cache: "no-store", signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * Live gold price (per gram) from the existing internal proxies.
 * Order: /api/gold-price/current → latest point of /api/gold-price/chart → null.
 */
export function useGoldPrice({ pollMs = 30000 } = {}) {
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(true);
  const mounted = useRef(true);

  const load = useCallback(async (signal) => {
    // 1) current price endpoint
    try {
      const data = await fetchJson("/api/gold-price/current", signal);
      const candidate = normalizePrice(data?.buyPrice ?? data?.sellPrice ?? data?.price ?? data?.data?.price);
      if (Number.isFinite(candidate)) {
        if (mounted.current) {
          setPrice(candidate);
          setLoading(false);
        }
        return;
      }
    } catch (e) {
      if (e?.name === "AbortError") return;
    }

    // 2) fallback: last chart point for today
    try {
      const arr = await fetchJson("/api/gold-price/chart?range=daily", signal);
      const points = Array.isArray(arr) ? arr : Array.isArray(arr?.data) ? arr.data : [];
      for (let i = points.length - 1; i >= 0; i--) {
        const candidate = normalizePrice(points[i]?.buyPrice ?? points[i]?.sellPrice ?? points[i]?.price);
        if (Number.isFinite(candidate)) {
          if (mounted.current) {
            setPrice(candidate);
            setLoading(false);
          }
          return;
        }
      }
    } catch (e) {
      if (e?.name === "AbortError") return;
    }

    if (mounted.current) setLoading(false);
  }, []);

  useEffect(() => {
    mounted.current = true;
    const ctrl = new AbortController();
    load(ctrl.signal);
    const id = pollMs > 0 ? setInterval(() => load(), pollMs) : null;
    return () => {
      mounted.current = false;
      ctrl.abort();
      if (id) clearInterval(id);
    };
  }, [load, pollMs]);

  return { price, loading };
}
