import { NextResponse } from "next/server";
import { backendUrl } from "@/lib/api/backend";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const query = date ? `?date=${encodeURIComponent(date)}` : "";

    const res = await fetch(backendUrl(`/gold-price/archive${query}`), { cache: "no-store" });
    const data = await res.json().catch(() => null);

    if (!data) {
      return NextResponse.json({ success: false, message: "پاسخ نامعتبر از سرور", data: [] }, { status: 502 });
    }

    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error.message || "خطا در ارتباط با سرور", data: [] },
      { status: 500 },
    );
  }
}
