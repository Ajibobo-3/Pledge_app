// ARENA market maths and sample markets.
// Everything here is sample data. Swap SEED_MARKETS for a real market feed later.

export type Side = "YES" | "NO";
export type Category = "Crypto" | "Solana" | "Tech";

export type Market = {
  id: string;
  q: string;
  cat: Category;
  p: number; // probability of YES, 0..1
  liq: number; // depth: higher means bets move the odds less
  vol: number; // traded volume, USD
  ends: string;
  rules: string;
  history: number[]; // recent YES probabilities, oldest first
  mine?: boolean;
};

export type Trade = { id: number; mid: string; who: string; side: Side; amt: number; at: number };
export type Position = { mid: string; side: Side; shares: number; cost: number };

const FEE = 0.02; // 2% trading fee
export const HOLDER_FEE = 0.01; // 1% for $ARENA holders

// Deterministic pseudo-random walk so first paint is stable between server and client.
function seedHistory(end: number, seed: number) {
  const out: number[] = [];
  let p = end;
  let s = seed;
  for (let i = 0; i < 40; i++) {
    s = (s * 9301 + 49297) % 233280;
    const r = s / 233280 - 0.5;
    p = Math.min(0.97, Math.max(0.03, p - r * 0.04));
    out.unshift(p);
  }
  out[out.length - 1] = end;
  return out;
}

const raw: Omit<Market, "history">[] = [
  { id: "sol-fri", q: "SOL above $200 on Friday?", cat: "Solana", p: 0.38, liq: 4000, vol: 182400, ends: "Fri 20:00 UTC", rules: "Resolves YES if the SOL spot price is above $200.00 at Friday 20:00 UTC on the source named at launch." },
  { id: "spacex-ipo", q: "SpaceX IPO in 2026?", cat: "Tech", p: 0.22, liq: 6000, vol: 421900, ends: "Dec 31", rules: "Resolves YES if SpaceX shares begin trading on a public stock exchange by 23:59 UTC on December 31, 2026." },
  { id: "bonk-1", q: "BONK still the #1 Solana meme this week?", cat: "Solana", p: 0.64, liq: 2500, vol: 58300, ends: "Sun 23:59 UTC", rules: "Resolves YES if BONK is the largest Solana meme coin by market cap at the end date, on the source named at launch." },
  { id: "btc-ath", q: "BTC new all-time high before Jan 1?", cat: "Crypto", p: 0.31, liq: 8000, vol: 903200, ends: "Dec 31", rules: "Resolves YES if Bitcoin prints a new all-time high price before 00:00 UTC on January 1." },
  { id: "jitosol-tvl", q: "JitoSOL TVL above $3B by Dec 31?", cat: "Solana", p: 0.45, liq: 3000, vol: 74100, ends: "Dec 31", rules: "Resolves YES if Jito's JitoSOL total value locked is above $3B at the end date, on the source named at launch." },
  { id: "sol-dex-volume", q: "Solana DEX daily volume record this month?", cat: "Solana", p: 0.52, liq: 3500, vol: 133700, ends: "Dec 31", rules: "Resolves YES if Solana DEXs set a new all-time daily trading volume record before the end date, on the source named at launch." },
];

export const SEED_MARKETS: Market[] = raw.map((m, i) => ({ ...m, history: seedHistory(m.p, 17 + i * 31) }));

const sideP = (m: Market, side: Side) => (side === "YES" ? m.p : 1 - m.p);

// Quote a bet: how many $1 shares you get, what it pays if right, and where the odds land.
export function quote(m: Market, side: Side, amount: number, holder: boolean) {
  const fee = amount * (holder ? HOLDER_FEE : FEE);
  const net = amount - fee;
  const p0 = sideP(m, side);
  const p1 = (p0 * m.liq + net) / (m.liq + net);
  const avg = (p0 + p1) / 2;
  const shares = net / avg;
  const newYes = side === "YES" ? p1 : 1 - p1;
  return { fee, shares, payout: shares, profit: shares - amount, avg, newYes };
}

export function applyBet(m: Market, side: Side, amount: number): Market {
  const q = quote(m, side, amount, false);
  const history = [...m.history.slice(-39), q.newYes];
  return { ...m, p: q.newYes, vol: m.vol + amount, history };
}

export const positionValue = (pos: Position, m: Market) => pos.shares * sideP(m, pos.side);

const nf = (d: number) => new Intl.NumberFormat("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
export const fmt = (n: number, d = 2) => nf(d).format(n);
export const usd = (n: number) => (n < 0 ? "-$" : "$") + fmt(Math.abs(n), 2);
export const pct = (p: number) => Math.round(p * 100) + "%";
export const cents = (p: number) => Math.round(p * 100) + "¢";
export const compact = (n: number) => "$" + new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

const HEX = "0123456789abcdef";
export function fakeWho(seed: number) {
  let s = Math.imul(seed + 1, 2654435761) >>> 0;
  const next = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return HEX[(s >>> 16) & 15]; };
  return "0x" + next() + next() + next() + next() + "…" + next() + next();
}

export function ago(ms: number) {
  const s = Math.max(1, Math.round(ms / 1000));
  if (s < 60) return s + "s ago";
  return Math.round(s / 60) + "m ago";
}

export function validQuestion(q: string) {
  const t = q.trim();
  if (t.length < 10) return "Make it a bit longer so people know what they're betting on.";
  if (t.length > 120) return "Keep it under 120 characters.";
  if (!t.endsWith("?")) return "Phrase it as a yes-or-no question ending in ?";
  return "";
}
