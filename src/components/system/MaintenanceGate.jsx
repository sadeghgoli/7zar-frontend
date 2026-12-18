"use client";

import { useEffect, useState } from "react";

export default function MaintenanceGate({ children }) {
  const [state, setState] = useState({ loading: true, active: false, message: "" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/site-config", { cache: "no-store" });
        const cfg = await res.json();
        if (cancelled) return;
        if (cfg?.success === false) {
          setState({
            loading: false,
            active: true,
            message: cfg.message || "سایت در حال بروزرسانی است. لطفاً بعداً مراجعه کنید.",
          });
          return;
        }
        setState({ loading: false, active: false, message: "" });
      } catch {
        if (!cancelled) setState({ loading: false, active: false, message: "" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (state.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fff7e6]">
        <p className="text-gray-600">در حال بارگذاری...</p>
      </div>
    );
  }

  if (state.active) {
    return (
      <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-[#fff7e6] via-white to-[#fde8c8] flex items-center justify-center p-6">
        <div className="relative z-10 max-w-2xl w-full">
          <div className="rounded-2xl border border-[#b47d27]/20 bg-white/80 backdrop-blur-md shadow-xl p-8 text-center">
            <h1 className="text-3xl font-extrabold mb-3 bg-gradient-to-r from-[#b47d27] to-[#d4a04f] bg-clip-text text-transparent">
              در حال بروزرسانی
            </h1>
            <p className="text-gray-700 leading-7">{state.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
