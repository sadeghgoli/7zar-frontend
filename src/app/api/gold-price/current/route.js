import { NextResponse } from "next/server";
import { backendUrl } from "@/lib/api/backend";

export async function GET() {
  try {
    const res = await fetch(backendUrl("/gold-price/current"), { cache: "no-store" });

    if (!res.ok) {
      return NextResponse.json({ error: "خطا در دریافت قیمت طلا" }, { status: res.status });
    }

    const data = await res.json();
    const current = data?.data || null;
    let price = null;
    if (data.success && current) price = current.price;
    else if (data.price) price = data.price;
    else if (data.buyPrice) price = data.buyPrice;

    return NextResponse.json({
      buyPrice: price,
      price,
      success: price != null,
      change_value: current?.change_value ?? 0,
      change_percent: current?.change_percent ?? 0,
      timestamp: current?.timestamp ?? null,
      persianDate: current?.persianDate ?? null,
      persianTime: current?.persianTime ?? null,
      source: current?.source ?? null,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
