// PLEDGE lending maths and demo market data.
// Everything here is mock data. Swap getMarket() for live prices/oracles later.

export type Asset = "USDC" | "HYPE";

export type Collateral = {
  id: string;
  sym: string;
  name: string;
  initials: string;
  tint: string;
  price: number; // USD, demo
  held: number; // user's wallet balance, demo
  maxLtv: number; // max borrow as share of collateral value
  liqThreshold: number; // liquidation when debt > value * liqThreshold
  baseRate: number; // APR %
  trending?: boolean;
};

export const HYPE_PRICE = 30; // demo

const CORE: Collateral[] = [
  { id: "khype", sym: "kHYPE", name: "Kinetiq Staked HYPE", initials: "kH", tint: "#C6F432", price: 30.9, held: 120, maxLtv: 0.7, liqThreshold: 0.78, baseRate: 4.2 },
  { id: "kntq", sym: "KNTQ", name: "Kinetiq", initials: "KN", tint: "#8FD3FF", price: 0.32, held: 25000, maxLtv: 0.45, liqThreshold: 0.6, baseRate: 7.8 },
  { id: "montra", sym: "MONTRA", name: "Montra", initials: "MO", tint: "#D9B8FF", price: 0.05, held: 80000, maxLtv: 0.35, liqThreshold: 0.5, baseRate: 9.5 },
];

// The trending slot rotates. In production this list comes from a trending feed.
export const TRENDING: Pick<Collateral, "sym" | "name" | "initials" | "price" | "held">[] = [
  { sym: "PURR", name: "Purr", initials: "PU", price: 0.18, held: 40000 },
  { sym: "CATBAL", name: "Catbal", initials: "CB", price: 0.012, held: 600000 },
  { sym: "STONKS", name: "Stonks", initials: "ST", price: 0.004, held: 2000000 },
];

export function getMarket(trendIdx: number): Collateral[] {
  const m = TRENDING[trendIdx % TRENDING.length];
  return [
    ...CORE,
    { id: "meme", tint: "#FFB547", maxLtv: 0.25, liqThreshold: 0.4, baseRate: 14, trending: true, ...m },
  ];
}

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
export const money = (usdValue: number, asset: Asset) =>
  asset === "HYPE" ? fmt(usdValue / HYPE_PRICE, 2) + " HYPE" : usd(usdValue);
