import { NextResponse } from "next/server";
import { backendUrl } from "@/lib/api/backend";

const MAX_LIMIT = 10000;
const DEFAULT_LIMIT = 3000;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawLimit = Number(searchParams.get("limit"));
    const limit = Number.isFinite(rawLimit)
      ? Math.min(MAX_LIMIT, Math.max(1, Math.floor(rawLimit)))
      : DEFAULT_LIMIT;

    const res = await fetch(backendUrl(`/gold-price/history?limit=${limit}`), {
      cache: "no-store",
    });
    const data = await res.json().catch(() => null);
    if (!data) {
      return NextResponse.json(
        { success: false, message: "پاسخ نامعتبر از سرور", data: [] },
        { status: 502 },
      );
    }
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error?.message || "خطا در ارتباط با سرور", data: [] },
      { status: 500 },
    );
  }
}
