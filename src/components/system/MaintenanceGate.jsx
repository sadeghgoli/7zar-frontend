"use client";

import { useEffect, useState } from "react";

export default function MaintenanceGate({ children }) {
  const [state, setState] = useState({ active: false, message: "" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/site-config", { cache: "no-store" });
        const cfg = await res.json();
        if (cancelled) return;
        if (cfg?.success === false || cfg?.maintenance === true) {
          setState({
            active: true,
            message: cfg.message || "سایت در حال بروزرسانی است. لطفاً بعداً مراجعه کنید.",
          });
          return;
        }
        setState({ active: false, message: "" });
      } catch {
        if (!cancelled) setState({ active: false, message: "" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.active) {
    return (
      <div
        style={{
          minHeight: "100vh",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
          background:
            "radial-gradient(60% 50% at 50% 20%, color-mix(in srgb, var(--logo) 16%, transparent), transparent), var(--bg)",
          color: "var(--fg)",
          fontFamily: "var(--font)",
        }}
      >
        <div
          className="sz-card"
          style={{ position: "relative", zIndex: 1, maxWidth: 560, width: "100%", padding: 32, textAlign: "center" }}
        >
          <span className="sz-pill" style={{ marginBottom: 16 }}>
            <i />
            به‌زودی برمی‌گردیم
          </span>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800, margin: "10px 0 12px", color: "var(--gold)" }}>
            در حال بروزرسانی
          </h1>
          <p style={{ color: "var(--muted)", lineHeight: 1.9, margin: 0 }}>{state.message}</p>
        </div>
      </div>
    );
  }

  return children;
}
