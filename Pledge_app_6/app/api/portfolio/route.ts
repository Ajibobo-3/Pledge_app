import { NextResponse, type NextRequest } from "next/server";
import { NotConfigured, getPortfolio } from "@/lib/helius";
import { isSolanaAddress } from "@/lib/solana";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const owner = req.nextUrl.searchParams.get("owner") ?? "";
  if (!isSolanaAddress(owner)) return NextResponse.json({ error: "bad_owner" }, { status: 400 });
  try {
    const portfolio = await getPortfolio(owner);
    return NextResponse.json({ portfolio }, { headers: { "cache-control": "private, max-age=15" } });
  } catch (e) {
    if (e instanceof NotConfigured) return NextResponse.json({ error: "not_configured" }, { status: 503 });
    console.error(e);
    return NextResponse.json({ error: "upstream" }, { status: 502 });
  }
}
