// Server-only helpers for Helius mainnet reads. Never import this from a client component:
// it reads HELIUS_API_KEY, which must stay on the server.
import "server-only";
import { ALL_PRICED_MINTS, SOL_MINT, type LivePortfolio, type LivePrices } from "./solana";

const MAINNET = "https://mainnet.helius-rpc.com/";

export class NotConfigured extends Error {}

async function das<T>(method: string, params: unknown): Promise<T> {
  const key = process.env.HELIUS_API_KEY;
  if (!key) throw new NotConfigured("HELIUS_API_KEY is not set");
  const res = await fetch(`${MAINNET}?api-key=${encodeURIComponent(key)}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: "pledge", method, params }),
    // Cache briefly at the edge so a busy page doesn't burn credits.
    next: { revalidate: 30 },
  });
  if (!res.ok) throw new Error(`Helius ${method} failed: ${res.status}`);
  const body = (await res.json()) as { result?: T; error?: { message: string } };
  if (body.error) throw new Error(`Helius ${method}: ${body.error.message}`);
  return body.result as T;
}

type DasAsset = {
  id: string;
  token_info?: { balance?: number; decimals?: number; price_info?: { price_per_token?: number } };
};

/** USD price per token for every mint PLEDGE uses, from Helius DAS token_info. */
export async function getPrices(): Promise<LivePrices> {
  const assets = await das<DasAsset[]>("getAssetBatch", { ids: ALL_PRICED_MINTS, options: { showFungible: true } });
  const out: LivePrices = {};
  for (const a of assets ?? []) {
    const p = a?.token_info?.price_info?.price_per_token;
    if (a?.id && typeof p === "number" && p > 0) out[a.id] = p;
  }
  return out;
}

/** SOL and fungible token balances (whole units) for one wallet. */
export async function getPortfolio(owner: string): Promise<LivePortfolio> {
  const result = await das<{ items: DasAsset[]; nativeBalance?: { lamports: number } }>("getAssetsByOwner", {
    ownerAddress: owner,
    page: 1,
    limit: 1000,
    displayOptions: { showFungible: true, showNativeBalance: true },
  });
  const tokens: Record<string, number> = {};
  for (const a of result.items ?? []) {
    const ti = a.token_info;
    if (!ti || typeof ti.balance !== "number" || typeof ti.decimals !== "number") continue;
    if (!ALL_PRICED_MINTS.includes(a.id) || a.id === SOL_MINT) continue;
    tokens[a.id] = ti.balance / 10 ** ti.decimals;
  }
  return { sol: (result.nativeBalance?.lamports ?? 0) / 1e9, tokens };
}
