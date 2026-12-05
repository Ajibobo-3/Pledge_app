"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Asset, Collateral, TONE, TRENDING, fmt, getMarket, liveRate, money, price, risk, solPriceFrom, usd,
} from "@/lib/pledge";
import { short, useSolanaWallet } from "@/lib/wallet";
import { usePortfolio, usePrices } from "@/lib/useLive";
import WalletSheet from "./WalletSheet";
import Vault from "./Vault";

type Screen = "home" | "pick" | "borrow" | "quote" | "vault";

const Back = ({ onClick }: { onClick: () => void }) => (
  <button className="back" onClick={onClick} aria-label="Back">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
  </button>
);

const Shield = ({ size = 14, color = "#C6F432" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>
);

function HealthBar({ c, debtUsd, height = 12 }: { c: Collateral; debtUsd: number; height?: number }) {
  const r = risk(c, debtUsd);
  return (
    <div className="bar" style={{ height }} role="meter" aria-label="Loan health" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(r.barPct)}>
      <div style={{ width: `${r.barPct}%`, background: TONE[r.tone].color }} />
    </div>
  );
}

function RiskRows({ c, debtUsd }: { c: Collateral; debtUsd: number }) {
  const r = risk(c, debtUsd);
  const t = TONE[r.tone];
  return (
    <>
      <div className="row" style={{ fontSize: 14 }}>
        <span className="muted">Health</span>
        <span style={{ color: t.color, fontWeight: 700 }}>{t.label}{Number.isFinite(r.health) ? ` · ${fmt(r.health, 2)}` : ""}</span>
      </div>
      <HealthBar c={c} debtUsd={debtUsd} />
      <div className="row" style={{ fontSize: 14 }}>
        <span className="muted">Liquidation price</span>
        <span style={{ fontWeight: 600 }}>{r.liqPrice === null ? "None" : `${price(r.liqPrice)}`}</span>
      </div>
      <div className="muted small">
        {r.dropPct === null ? "No debt. Nothing can be liquidated." : `${c.sym} can fall ${fmt(r.dropPct, 0)}% before liquidation.`}
      </div>
    </>
  );
}

export default function PledgeApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [collId, setCollId] = useState("jitosol");
  const [asset, setAsset] = useState<Asset>("USDC");
  const [pct, setPct] = useState(50);
  const [boost, setBoost] = useState(false);
  const [trendIdx, setTrendIdx] = useState(0);
  const [drop, setDrop] = useState(0);
  const [copied, setCopied] = useState(false);

  const sw = useSolanaWallet();
  const [walletOpen, setWalletOpen] = useState(false);
  const { prices, status: priceStatus } = usePrices();
  const { portfolio, error: portfolioError } = usePortfolio(sw.connected?.address ?? null);
  const live = useMemo(() => ({ prices, portfolio: sw.connected ? portfolio : null }), [prices, portfolio, sw.connected]);
  const solPrice = solPriceFrom(prices);
  const m = (u: number, a: Asset) => money(u, a, solPrice);
  const market = useMemo(() => getMarket(trendIdx, live), [trendIdx, live]);
  useEffect(() => { if (sw.connected) setWalletOpen(false); }, [sw.connected]);

  const bags = market.reduce((s, c) => s + c.price * c.held, 0);
  const coll = market.find((c) => c.id === collId) ?? market[0];
  const borrowUsd = coll.price * coll.held * coll.maxLtv * (pct / 100);
  const rate = liveRate(coll, pct / 100, 0, boost);
  const stressed: Collateral = { ...coll, price: coll.price * (1 - drop / 100) };
  const stressedRisk = risk(stressed, borrowUsd);
  const baseRisk = risk(coll, borrowUsd);
  const liquidated = stressedRisk.health < 1;
  const held = coll.held > 0;

  const go = (s: Screen) => setScreen(s);
  const openQuote = () => { setDrop(0); setCopied(false); go("quote"); };

  const quoteText = () =>
    `PLEDGE quote: pledge ${fmt(coll.held, coll.held < 1000 ? 2 : 0)} ${coll.sym}, borrow ${m(borrowUsd, asset)} at ~${fmt(rate, 2)}% APR. ` +
    `Liquidation price ${baseRisk.liqPrice === null ? "none" : price(baseRisk.liqPrice)}; ${coll.sym} can fall ${fmt(baseRisk.dropPct ?? 0, 0)}% first.`;

  const share = async () => {
    const text = quoteText();
    try {
      if (navigator.share) await navigator.share({ title: "My PLEDGE quote", text });
      else { await navigator.clipboard.writeText(text); setCopied(true); }
    } catch {
      try { await navigator.clipboard.writeText(text); setCopied(true); } catch { /* user cancelled */ }
    }
  };

  const bagsLabel = !sw.connected ? "Example bags" : portfolioError ? "Couldn't load your bags" : portfolio ? "Your bags" : "Loading your bags…";

  return (
    <div className="phone" id="app">
      {screen === "home" && (
        <div className="screen">
          <div className="row">
            <span className="display" style={{ fontSize: 26, letterSpacing: -0.5 }}>PLEDGE</span>
            <button className="walletbtn" onClick={() => setWalletOpen(true)}>
              {sw.connected ? <><span className="livedot" />{short(sw.connected.address)}</> : "Connect"}
            </button>
          </div>
          <div className="card" style={{ borderRadius: 24, padding: 22, gap: 6 }}>
            <span className="muted small" style={{ fontWeight: 500 }}>{bagsLabel}</span>
            <span className="display" style={{ fontSize: 42 }}>{usd(bags)}</span>
            <span className="muted small">
              {sw.connected ? `${market.filter((c) => c.held > 0).length} of ${market.length} pledgeable assets held` : "Connect a wallet to use your own"}
              {priceStatus === "live" ? " · live prices" : ""}
            </span>
          </div>
          <button className="cta" style={{ height: 64, fontSize: 19 }} onClick={() => go("pick")}>See what you can borrow</button>
          <button className="card" style={{ flexDirection: "row", alignItems: "center", gap: 14, textAlign: "left" }} onClick={() => go("vault")}>
            <span className="coin" style={{ width: 40, height: 40, borderRadius: 12, background: "var(--surface-2)" }}><Shield size={20} /></span>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontWeight: 600, fontSize: 15 }}>Private balance</span>
              <span className="muted small">Shield SOL with Helius Privacy Rings · devnet</span>
            </span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
          <div className="muted" style={{ textAlign: "center", fontSize: 14 }}>Don&apos;t sell the bag. Pledge it.</div>
          <button className="card" style={{ flexDirection: "row", alignItems: "center", gap: 14, textAlign: "left" }} onClick={() => setBoost(!boost)} aria-pressed={boost}>
            <span className="coin" style={{ width: 40, height: 40, borderRadius: 12, background: "var(--surface-2)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C6F432" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
            </span>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontWeight: 600, fontSize: 15 }}>$PLEDGE boost</span>
              <span className="muted small">Holding 500 $PLEDGE takes 1% off your quote</span>
            </span>
            <span className={`toggle${boost ? " on" : ""}`}><span /></span>
          </button>
        </div>
      )}

      {screen === "pick" && (
        <div className="screen">
          <Back onClick={() => go("home")} />
          <h1 className="h1">What would you pledge?</h1>
          {market.map((c) => (
            <div className="asset" key={c.id}>
              <button onClick={() => { setCollId(c.id); setPct(50); go("borrow"); }}>
                <span className="coin" style={{ background: c.tint }}>{c.initials}</span>
                <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                  <span style={{ fontWeight: 600, fontSize: 16 }}>{c.sym}{c.trending && <span className="badge">TRENDING</span>}</span>
                  <span className="muted small">{fmt(c.held, c.held > 0 && c.held < 1000 ? 2 : 0)} {c.sym} · {price(c.price)}</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 }}>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{usd(c.price * c.held)}</span>
                  <span className="muted" style={{ fontSize: 12 }}>up to {Math.round(c.maxLtv * 100)}%</span>
                </span>
              </button>
              {c.trending && (
                <button className="rotate" onClick={() => setTrendIdx((trendIdx + 1) % TRENDING.length)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFB547" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-4 4 0-2-1-5-3-7 0 4-4 7-4 12 0 4 3 7 8 7z" /></svg>
                  Show the next trending meme
                </button>
              )}
            </div>
          ))}
          <div className="muted" style={{ fontSize: 12, textAlign: "center" }}>Riskier bags let you borrow less.</div>
        </div>
      )}

      {screen === "borrow" && (
        <div className="screen">
          <div className="row">
            <Back onClick={() => go("pick")} />
            <span className="muted small" style={{ fontWeight: 500 }}>{fmt(coll.held, coll.held > 0 && coll.held < 1000 ? 2 : 0)} {coll.sym}</span>
          </div>
          <div className="seg">
            {(["USDC", "SOL"] as Asset[]).map((a) => (
              <button key={a} aria-pressed={asset === a} onClick={() => setAsset(a)}>Get {a}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "6px 0" }}>
            <div className="big" aria-live="polite">{m(borrowUsd, asset)}</div>
            <div className="muted small" style={{ textAlign: "center" }}>
              {held ? `You could borrow up to ${Math.round(coll.maxLtv * 100)}% of your ${coll.sym}.` : `You don't hold any ${coll.sym} in this wallet.`}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label htmlFor="amt" className="muted small" style={{ fontWeight: 500 }}>How much to borrow</label>
            <input id="amt" type="range" min={5} max={100} step={1} value={pct} onChange={(e) => setPct(Number(e.target.value))} disabled={!held} />
            <div className="chips" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
              {([[25, "25%"], [50, "50%"], [75, "75%"], [100, "Max"]] as const).map(([v, l]) => (
                <button key={v} className="chip" aria-pressed={pct === v} onClick={() => setPct(v)} disabled={!held}>{l}</button>
              ))}
            </div>
          </div>
          <div className="card" style={{ gap: 14 }}>
            <div className="row" style={{ fontSize: 14 }}>
              <span className="muted">Estimated rate</span>
              <span style={{ fontWeight: 700, fontSize: 16 }}>{fmt(rate, 2)}% APR</span>
            </div>
            <RiskRows c={coll} debtUsd={borrowUsd} />
          </div>
          <button className="cta" disabled={!held} onClick={openQuote}>
            {held ? "Stress-test this quote" : `Add ${coll.sym} to your wallet to get a quote`}
          </button>
        </div>
      )}

      {screen === "quote" && (
        <div className="screen">
          <div className="row">
            <Back onClick={() => go("borrow")} />
            <span className="muted small" style={{ fontWeight: 500 }}>Your quote</span>
          </div>
          <div className="card" style={{ gap: 8 }}>
            <span className="muted small">Pledge {fmt(coll.held, coll.held < 1000 ? 2 : 0)} {coll.sym} to borrow</span>
            <span className="display" style={{ fontSize: 38 }}>{m(borrowUsd, asset)}</span>
            <span className="muted small">at about {fmt(rate, 2)}% APR · prices update every 30 seconds</span>
          </div>
          <div className="card" style={{ gap: 12 }}>
            <div className="row">
              <label htmlFor="drop" style={{ fontWeight: 600, fontSize: 15 }}>What if {coll.sym} drops?</label>
              <b style={{ color: drop ? "#FFB547" : "var(--text)" }}>-{drop}%</b>
            </div>
            <input id="drop" type="range" min={0} max={90} step={1} value={drop} onChange={(e) => setDrop(Number(e.target.value))} />
            <div className="row small"><span className="muted">{coll.sym} price</span><span>{price(stressed.price)}</span></div>
            <RiskRows c={stressed} debtUsd={borrowUsd} />
            <div className={`verdict${liquidated ? " bad" : ""}`} role="status">
              {liquidated
                ? `At -${drop}%, this loan would be liquidated. Borrow less to stay safe.`
                : stressedRisk.tone === "safe" ? "Still safe at this price." : "Getting close. Consider borrowing less."}
            </div>
          </div>
          <div style={{ flex: 1 }} />
          <button className="cta" onClick={share}>{copied ? "Quote copied" : "Share this quote"}</button>
          <button className="ghost" onClick={() => go("home")}>Done</button>
        </div>
      )}

      {screen === "vault" && (
        <div className="screen">
          <div className="row">
            <Back onClick={() => go("home")} />
            <span className="muted small" style={{ fontWeight: 500 }}>Private balance</span>
          </div>
          <Vault owner={sw.connected} onConnect={() => setWalletOpen(true)} />
        </div>
      )}

      {walletOpen && (
        <WalletSheet
          wallets={sw.wallets}
          connected={sw.connected}
          error={sw.error}
          onConnect={sw.connect}
          onDisconnect={sw.disconnect}
          onClose={() => setWalletOpen(false)}
        />
      )}
    </div>
  );
}
