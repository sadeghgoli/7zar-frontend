import { NextResponse } from "next/server";
import { backendUrl } from "@/lib/api/backend";

const RANGE_MAP = { daily: "1d", weekly: "7d", monthly: "30d" };

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "daily";
    const backendRange = RANGE_MAP[range] || "1d";

    const res = await fetch(backendUrl(`/gold-price/chart?range=${backendRange}`), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch {
    return NextResponse.json({ error: "خطا در دریافت داده‌های نمودار" }, { status: 500 });
  }
}
