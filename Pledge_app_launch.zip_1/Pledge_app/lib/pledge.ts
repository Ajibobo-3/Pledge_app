// PLEDGE lending maths and fallback market data.
// Sample data, overridden by live Helius prices and wallet balances when available.
import { COLLATERAL_MINTS, MEME_MINTS, SOL_MINT, type LivePortfolio, type LivePrices } from "./solana";

export type Asset = "USDC" | "SOL";

export type Collateral = {
  id: string;
  sym: string;
  name: string;
  initials: string;
  tint: string;
  price: number; // USD, fallback when live prices are unavailable
  held: number; // example holdings shown before a wallet connects
  maxLtv: number; // max borrow as share of collateral value
  liqThreshold: number; // liquidation when debt > value * liqThreshold
  baseRate: number; // APR %
  trending?: boolean;
};

export const SOL_PRICE = 140; // fallback

const CORE: Collateral[] = [
  { id: "jitosol", sym: "JitoSOL", name: "Jito Staked SOL", initials: "JS", tint: "#C6F432", price: 172, held: 22, maxLtv: 0.7, liqThreshold: 0.78, baseRate: 4.2 },
  { id: "jto", sym: "JTO", name: "Jito", initials: "JT", tint: "#8FD3FF", price: 2.1, held: 3800, maxLtv: 0.45, liqThreshold: 0.6, baseRate: 7.8 },
  { id: "jup", sym: "JUP", name: "Jupiter", initials: "JU", tint: "#D9B8FF", price: 0.6, held: 6500, maxLtv: 0.35, liqThreshold: 0.5, baseRate: 9.5 },
];

// The trending slot rotates. In production this list comes from a trending feed.
export const TRENDING: Pick<Collateral, "sym" | "name" | "initials" | "price" | "held">[] = [
  { sym: "BONK", name: "Bonk", initials: "BO", price: 0.000018, held: 400000000 },
  { sym: "WIF", name: "dogwifhat", initials: "WI", price: 0.9, held: 8000 },
  { sym: "POPCAT", name: "Popcat", initials: "PO", price: 0.35, held: 20000 },
];

export type Live = { prices: LivePrices | null; portfolio: LivePortfolio | null };

export const mintFor = (id: string, trendIdx: number) =>
  id === "meme" ? MEME_MINTS[trendIdx % MEME_MINTS.length].mint : COLLATERAL_MINTS[id]?.mint;

/**
 * The collateral list. With live data: real USD prices from Helius, and the
 * connected wallet's real balances (zero when it holds none). Without: samples.
 */
export function getMarket(trendIdx: number, live?: Live): Collateral[] {
  const m = TRENDING[trendIdx % TRENDING.length];
  const base: Collateral[] = [
    ...CORE,
    { id: "meme", tint: "#FFB547", maxLtv: 0.25, liqThreshold: 0.4, baseRate: 14, trending: true, ...m },
  ];
  if (!live) return base;
  return base.map((c) => {
    const mint = mintFor(c.id, trendIdx);
    const p = mint ? live.prices?.[mint] : undefined;
    const held = live.portfolio ? (mint ? live.portfolio.tokens[mint] ?? 0 : 0) : c.held;
    return { ...c, price: p ?? c.price, held };
  });
}

export const solPriceFrom = (prices: LivePrices | null) => prices?.[SOL_MINT] ?? SOL_PRICE;

export function liveRate(c: Collateral, utilisation: number, jitter: number, boost: boolean) {
  return c.baseRate + utilisation * 1.5 + jitter - (boost ? 1 : 0);
}

export type Risk = {
  health: number; // Infinity when no debt
  barPct: number;
  tone: "safe" | "watch" | "risky";
  liqPrice: number | null;
  dropPct: number | null;
};

export function risk(c: Collateral, debtUsd: number): Risk {
  if (debtUsd <= 1e-6) return { health: Infinity, barPct: 100, tone: "safe", liqPrice: null, dropPct: null };
  const value = c.price * c.held;
  const health = (value * c.liqThreshold) / debtUsd;
  const liqPrice = debtUsd / (c.held * c.liqThreshold);
  const dropPct = Math.max(0, (1 - liqPrice / c.price) * 100);
  const tone = health >= 1.6 ? "safe" : health >= 1.25 ? "watch" : "risky";
  const barPct = Math.max(4, Math.min(100, ((health - 1) / 1.5) * 100));
  return { health, barPct, tone, liqPrice, dropPct };
}

export const TONE = {
  safe: { color: "#C6F432", label: "Safe" },
  watch: { color: "#FFB547", label: "Watch it" },
  risky: { color: "#FF6B6B", label: "Risky" },
} as const;

const nf = (d: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmt = (n: number, d = 2) => nf(d).format(n);
export const usd = (n: number) => "$" + fmt(n, 2);
export const price = (n: number) => "$" + (n >= 1 ? fmt(n, 2) : n >= 0.01 ? fmt(n, 4) : fmt(n, 6));
export const money = (usdValue: number, asset: Asset, solPrice = SOL_PRICE) =>
  asset === "SOL" ? fmt(usdValue / solPrice, 2) + " SOL" : usd(usdValue);
