import { NextResponse } from "next/server";
import { backendUrl } from "@/lib/api/backend";

export async function GET() {
  try {
    const res = await fetch(backendUrl("/gold-price/all"), {
      cache: "no-store",
      headers: { "Cache-Control": "no-cache" },
    });

    if (!res.ok) {
      return NextResponse.json({ success: false, error: "خطا در دریافت قیمت طلا" }, { status: res.status });
    }

    const payload = await res.json();
    if (!payload.success || !payload.data) {
      return NextResponse.json({ success: false, error: payload?.message || payload }, { status: 502 });
    }

    const prices = payload.data;
    const items = [
      ...(Array.isArray(prices.gold) ? prices.gold : []),
      ...(Array.isArray(prices.currency) ? prices.currency : []),
      ...(Array.isArray(prices.cryptocurrency) ? prices.cryptocurrency : []),
    ];
    const bySymbol = new Map(items.map((item) => [item.symbol, item]));
    const pick = (symbol) => bySymbol.get(symbol)?.price ?? null;

    return NextResponse.json({
      success: true,
      data: {
        gold18: pick("IR_GOLD_18K"),
        gold24: pick("IR_GOLD_24K"),
        goldMelted: pick("IR_GOLD_MELTED"),
        mazane: pick("IR_GOLD_MELTED"),
        dollar: pick("USD"),
        euro: pick("EUR"),
        ons: pick("XAUUSD"),
        tamamSeke: pick("IR_COIN_EMAMI"),
        nimSeke: pick("IR_COIN_HALF"),
        robSeke: pick("IR_COIN_QUARTER"),
        yekGerami: pick("IR_COIN_1G"),
        persianDate: prices._persianDate,
        persianTime: prices._persianTime,
        timestamp: prices._timestamp,
        source: prices._source,
        items: prices,
        raw: prices.zarbaha || {},
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ارتباط با سرور" },
      { status: 500 },
    );
  }
}
