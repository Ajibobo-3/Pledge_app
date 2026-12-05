// Solana mainnet token mints PLEDGE reads live data for.
// Each mint was checked against the project's official docs or major explorers.

export type TokenMeta = { sym: string; mint: string; decimals: number };

export const SOL_MINT = "So11111111111111111111111111111111111111112";
export const USDC_MINT = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";

// Keyed by the collateral id used in lib/pledge.ts.
export const COLLATERAL_MINTS: Record<string, TokenMeta> = {
  jitosol: { sym: "JitoSOL", mint: "J1toso1uCk3RLmjorhTtrVwY9HJ7X8V9yYac6Y7kGCPn", decimals: 9 },
  jto: { sym: "JTO", mint: "jtojtomepa8beP8AuQc6eXt5FriJwfFMwQx2v2f9mCL", decimals: 9 },
  jup: { sym: "JUP", mint: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", decimals: 6 },
};

// Trending meme slot, in rotation order (matches TRENDING in lib/pledge.ts).
export const MEME_MINTS: TokenMeta[] = [
  { sym: "BONK", mint: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", decimals: 5 },
  { sym: "WIF", mint: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", decimals: 6 },
  { sym: "POPCAT", mint: "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr", decimals: 9 },
];

export const ALL_PRICED_MINTS = [
  SOL_MINT,
  ...Object.values(COLLATERAL_MINTS).map((t) => t.mint),
  ...MEME_MINTS.map((t) => t.mint),
];

/** Live data the API routes return. Prices are USD; amounts are whole tokens. */
export type LivePrices = Record<string, number>;
export type LivePortfolio = { sol: number; tokens: Record<string, number> };

export function isSolanaAddress(s: string) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s);
}
