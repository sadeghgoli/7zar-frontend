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

    const data = await res.json();
    if (!data.success || !data.data) {
      return NextResponse.json({ success: false, error: data }, { status: 500 });
    }

    const prices = data.data;

    return NextResponse.json({
      success: true,
      data: {
        gold18: prices.Geram18,
        gold24: prices.Geram995 || prices.Geram999,
        mazane: prices.Mazane,
        dollar: prices.Dollar,
        euro: prices.Euro,
        ons: prices.Ons,
        tamamSeke: prices.Tamam,
        nimSeke: prices.Nim,
        robSeke: prices.Rob,
        yekGerami: prices.YekGerami,
        persianDate: prices._persianDate,
        persianTime: prices._persianTime,
        timestamp: prices._timestamp,
        raw: prices,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ارتباط با سرور" },
      { status: 500 },
    );
  }
}
