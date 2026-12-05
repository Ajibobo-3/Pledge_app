import { NextResponse } from "next/server";
import { NotConfigured, getPrices } from "@/lib/helius";

export const revalidate = 30;

export async function GET() {
  try {
    const prices = await getPrices();
    return NextResponse.json({ prices }, { headers: { "cache-control": "public, s-maxage=30, stale-while-revalidate=60" } });
  } catch (e) {
    if (e instanceof NotConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    console.error(e);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
