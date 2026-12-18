import { NextResponse } from "next/server";
import { backendUrl } from "@/lib/api/backend";

export async function GET() {
  try {
    const res = await fetch(backendUrl("/gold-price/current"), { cache: "no-store" });

    if (!res.ok) {
      return NextResponse.json({ error: "خطا در دریافت قیمت طلا" }, { status: res.status });
    }

    const data = await res.json();
    let price = null;
    if (data.success && data.data) price = data.data.price;
    else if (data.price) price = data.price;
    else if (data.buyPrice) price = data.buyPrice;

    return NextResponse.json({ buyPrice: price, price, success: true });
  } catch (e) {
    return NextResponse.json({ error: e.message || "Server error" }, { status: 500 });
  }
}
