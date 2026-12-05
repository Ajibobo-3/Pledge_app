"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Asset, Collateral, TONE, TRENDING, fmt, getMarket, liveRate, money, price, risk, solPriceFrom, usd,
} from "@/lib/pledge";
import { short, useSolanaWallet } from "@/lib/wallet";
import { usePortfolio, usePrices } from "@/lib/useLive";
import WalletSheet from "./WalletSheet";
import Vault from "./Vault";

type Screen = "home" | "pick" | "borrow" | "done" | "loan" | "repay" | "vault";
type Loan = { collId: string; trendIdx: number; asset: Asset; debtUsd: number; rate: number; priv: boolean };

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
  const t = TONE[r.tone];
  return (
    <div className="bar" style={{ height }} role="meter" aria-label="Loan health" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(r.barPct)}>
      <div style={{ width: `${r.barPct}%`, background: t.color }} />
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
        <span style={{ color: t.color, fontWeight: 700 }}>
          {t.label}{Number.isFinite(r.health) ? ` · ${fmt(r.health, 2)}` : ""}
        </span>
      </div>
      <HealthBar c={c} debtUsd={debtUsd} />
      <div className="row" style={{ fontSize: 14 }}>
        <span className="muted">Liquidation price</span>
        <span style={{ fontWeight: 600 }}>{r.liqPrice === null ? "None" : `${price(r.liqPrice)} per ${c.sym}`}</span>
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
  const [boost, setBoost] = useState(true);
  const [trendIdx, setTrendIdx] = useState(0);
  const [jitter, setJitter] = useState(0);
  const [loan, setLoan] = useState<Loan | null>(null);
  const [repayPct, setRepayPct] = useState(50);
  const [rewards, setRewards] = useState(120);
  const [toast, setToast] = useState("");
  const [priv, setPriv] = useState(true);
  const [publicView, setPublicView] = useState(false);

  // "Live" rate: small random drift standing in for a real rate feed.
  useEffect(() => {
    const t = setInterval(() => setJitter(Math.round((Math.random() * 0.3 - 0.15) * 100) / 100), 2200);
    return () => clearInterval(t);
  }, []);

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
  const rate = liveRate(coll, pct / 100, jitter, boost);

  const loanColl = loan ? getMarket(loan.trendIdx, live).find((c) => c.id === loan.collId)! : null;
  const repayUsd = loan ? loan.debtUsd * (repayPct / 100) : 0;
  const reward = Math.max(1, Math.round(repayUsd / 25));

  const go = (s: Screen) => { setToast(""); setScreen(s); };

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
          {toast && <div className="toast" role="status">{toast}</div>}
          <div className="card" style={{ borderRadius: 24, padding: 22, gap: 6 }}>
            <span className="muted small" style={{ fontWeight: 500 }}>{!sw.connected ? "Sample bags" : portfolioError ? "Couldn't load your bags" : portfolio ? "Your bags" : "Loading your bags…"}</span>
            <span className="display" style={{ fontSize: 42 }}>{usd(bags)}</span>
            <span className="muted small">{sw.connected ? `${market.filter((c) => c.held > 0).length} of ${market.length} pledgeable assets held` : "Connect a wallet to see yours"}{priceStatus === "live" ? " · live prices" : ""}</span>
          </div>
          {loan && loanColl && (
            <button className="card" style={{ textAlign: "left", border: "1px solid var(--line)" }} onClick={() => go("loan")}>
              <div className="row" style={{ width: "100%", fontSize: 14 }}>
                <span style={{ fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 6 }}>Active loan · {loanColl.sym}{loan.priv && <Shield />}</span>
                <span style={{ color: TONE[risk(loanColl, loan.debtUsd).tone].color, fontWeight: 600 }}>{TONE[risk(loanColl, loan.debtUsd).tone].label}</span>
              </div>
              <span className="display" style={{ fontSize: 24, letterSpacing: 0 }}>{m(loan.debtUsd, loan.asset)} owed</span>
              <div style={{ width: "100%" }}><HealthBar c={loanColl} debtUsd={loan.debtUsd} height={8} /></div>
            </button>
          )}
          <button className="cta" style={{ height: 64, fontSize: 19 }} onClick={() => go("pick")}>Pledge a bag</button>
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
              <span className="muted small">Hold 500 $PLEDGE: 1% off every rate</span>
            </span>
            <span className={`toggle${boost ? " on" : ""}`}><span /></span>
          </button>
          <div className="card row" style={{ flexDirection: "row" }}>
            <span style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontWeight: 600, fontSize: 15 }}>$PLEDGE rewards</span>
              <span className="muted small">Earned for repaying on time</span>
            </span>
            <span className="display" style={{ fontSize: 18, letterSpacing: 0, color: "var(--lime)" }}>{fmt(rewards, 0)} $PLEDGE</span>
          </div>
        </div>
      )}

      {screen === "pick" && (
        <div className="screen">
          <Back onClick={() => go("home")} />
          <h1 className="h1">What are you pledging?</h1>
          {market.map((c) => (
            <div className="asset" key={c.id}>
              <button onClick={() => { setCollId(c.id); setPct(50); go("borrow"); }}>
                <span className="coin" style={{ background: c.tint }}>{c.initials}</span>
                <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
                  <span style={{ fontWeight: 600, fontSize: 16 }}>{c.sym}{c.trending && <span className="badge">TRENDING</span>}</span>
                  <span className="muted small">{fmt(c.held, 0)} {c.sym}</span>
                </span>
                <span style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3 }}>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>${fmt(c.price * c.held, 0)}</span>
                  <span className="muted" style={{ fontSize: 12 }}>up to {Math.round(c.maxLtv * 100)}%</span>
                </span>
              </button>
              {c.trending && (
                <button className="rotate" onClick={() => setTrendIdx((trendIdx + 1) % TRENDING.length)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FFB547" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-4 4 0-2-1-5-3-7 0 4-4 7-4 12 0 4 3 7 8 7z" /></svg>
                  Slot rotates with what&apos;s hot · see next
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
            <span className="muted small" style={{ fontWeight: 500 }}>Pledging {fmt(coll.held, 0)} {coll.sym}</span>
          </div>
          <div className="seg">
            {(["USDC", "SOL"] as Asset[]).map((a) => (
              <button key={a} aria-pressed={asset === a} onClick={() => setAsset(a)}>Get {a}</button>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "6px 0" }}>
            <div className="big" aria-live="polite">{m(borrowUsd, asset)}</div>
            <div className="muted small" style={{ textAlign: "center" }}>You keep your {coll.sym}. Borrow up to {Math.round(coll.maxLtv * 100)}% of its value.</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label htmlFor="amt" className="muted small" style={{ fontWeight: 500 }}>How much to borrow</label>
            <input id="amt" type="range" min={5} max={100} step={1} value={pct} onChange={(e) => setPct(Number(e.target.value))} />
            <div className="chips" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
              {([[25, "25%"], [50, "50%"], [75, "75%"], [100, "Max"]] as const).map(([v, l]) => (
                <button key={v} className="chip" aria-pressed={pct === v} onClick={() => setPct(v)}>{l}</button>
              ))}
            </div>
          </div>
          <div className="card" style={{ gap: 14 }}>
            <div className="row" style={{ fontSize: 14 }}>
              <span className="muted" style={{ display: "flex", alignItems: "center", gap: 8 }}><span className="dot" />Live rate</span>
              <span style={{ fontWeight: 700, fontSize: 16 }}>{fmt(rate, 2)}% APR</span>
            </div>
            <RiskRows c={coll} debtUsd={borrowUsd} />
          </div>
          <button className="card" style={{ flexDirection: "row", alignItems: "center", gap: 12, textAlign: "left", padding: 14 }} onClick={() => setPriv(!priv)} aria-pressed={priv}>
            <span className="coin" style={{ width: 36, height: 36, borderRadius: 10, background: "var(--surface-2)" }}><Shield size={18} /></span>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
              <span style={{ fontWeight: 600, fontSize: 14 }}>Borrow privately</span>
              <span className="muted" style={{ fontSize: 12 }}>Preview of private loans with Helius Privacy Rings</span>
            </span>
            <span className={`toggle${priv ? " on" : ""}`}><span /></span>
          </button>
          <button className="cta" disabled={coll.held <= 0} onClick={() => { setLoan({ collId: coll.id, trendIdx, asset, debtUsd: borrowUsd, rate, priv }); setPublicView(false); go("done"); }}>
            {coll.held <= 0 ? `You don't hold any ${coll.sym}` : <>Pledge &amp; get {m(borrowUsd, asset)}</>}
          </button>
          <p className="muted" style={{ fontSize: 12, textAlign: "center", margin: 0 }}>Borrowing is simulated in this preview. No funds move.</p>
        </div>
      )}

      {screen === "done" && loan && loanColl && (
        <div className="screen" style={{ alignItems: "center", justifyContent: "center", textAlign: "center", gap: 18, padding: "32px 26px" }}>
          <div className="check">
            <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#0E0F0C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <h1 className="h1" style={{ fontSize: 34 }}>You got {m(loan.debtUsd, loan.asset)}</h1>
          <p className="muted" style={{ margin: 0, fontSize: 16, lineHeight: 1.5 }}>Your {loanColl.sym} is pledged, not sold. Repay any time to get it back.</p>
          {loan.priv && <span className="shieldtag"><Shield /> Shielded · only you can see the amount</span>}
          <button className="cta" style={{ marginTop: 12 }} onClick={() => go("loan")}>See my loan</button>
          <button className="ghost" onClick={() => go("home")}>Done</button>
        </div>
      )}

      {screen === "loan" && loan && loanColl && (
        <div className="screen">
          <div className="row">
            <Back onClick={() => go("home")} />
            {loan.priv && (
              <div className="seg" style={{ flex: 1, maxWidth: 230 }}>
                <button aria-pressed={!publicView} onClick={() => setPublicView(false)} style={{ height: 36, fontSize: 13 }}>My view</button>
                <button aria-pressed={publicView} onClick={() => setPublicView(true)} style={{ height: 36, fontSize: 13 }}>Public view</button>
              </div>
            )}
          </div>
          {loan.priv && publicView ? (
            <div className="card" style={{ gap: 14 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 700 }}><Shield size={18} /> What everyone else sees</span>
              <div className="row" style={{ fontSize: 14 }}><span className="muted">Wallet</span><span style={{ fontFamily: "ui-monospace, monospace" }}>7xKp…3Fa9</span></div>
              <div className="row" style={{ fontSize: 14 }}><span className="muted">Asset</span><span className="enc">encrypted</span></div>
              <div className="row" style={{ fontSize: 14 }}><span className="muted">Amount borrowed</span><span className="enc">encrypted</span></div>
              <div className="row" style={{ fontSize: 14 }}><span className="muted">Collateral amount</span><span className="enc">encrypted</span></div>
              <span className="muted small" style={{ lineHeight: 1.5 }}>Wallet addresses stay public. Amounts and assets are encrypted onchain with Helius Privacy Rings, so only you can read them.</span>
            </div>
          ) : (<>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <span className="muted" style={{ fontSize: 14, display: "inline-flex", alignItems: "center", gap: 6 }}>You owe{loan.priv && <><Shield /> shielded</>}</span>
            <span className="display" style={{ fontSize: 46 }}>{m(loan.debtUsd, loan.asset)}</span>
            <span className="muted" style={{ fontSize: 14 }}>at {fmt(loan.rate, 2)}% APR · backed by {fmt(loanColl.held, 0)} {loanColl.sym}</span>
          </div>
          <div className="card" style={{ gap: 14 }}>
            <div className="row" style={{ fontSize: 14 }}>
              <span className="muted">{loanColl.sym} price now</span>
              <span style={{ fontWeight: 600 }}>{price(loanColl.price)}</span>
            </div>
            <RiskRows c={loanColl} debtUsd={loan.debtUsd} />
          </div>
          </>)}
          <div style={{ flex: 1 }} />
          <button className="cta" onClick={() => { setRepayPct(50); go("repay"); }}>Repay</button>
        </div>
      )}

      {screen === "repay" && loan && loanColl && (
        <div className="screen" style={{ gap: 18 }}>
          <Back onClick={() => go("loan")} />
          <h1 className="h1">Repay</h1>
          <div className="big" aria-live="polite">{m(repayUsd, loan.asset)}</div>
          <div className="chips" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            {([[25, "25%"], [50, "50%"], [100, "All"]] as const).map(([v, l]) => (
              <button key={v} className="chip" style={{ height: 48, fontSize: 15 }} aria-pressed={repayPct === v} onClick={() => setRepayPct(v)}>{l}</button>
            ))}
          </div>
          <div className="card">
            <div className="row" style={{ fontSize: 14 }}>
              <span className="muted">Health after</span>
              <span style={{ color: TONE[risk(loanColl, loan.debtUsd - repayUsd).tone].color, fontWeight: 700 }}>
                {TONE[risk(loanColl, loan.debtUsd - repayUsd).tone].label}
              </span>
            </div>
            <HealthBar c={loanColl} debtUsd={loan.debtUsd - repayUsd} />
            <div className="row" style={{ fontSize: 14 }}>
              <span className="muted">Still owed</span>
              <span style={{ fontWeight: 600 }}>{m(loan.debtUsd - repayUsd, loan.asset)}</span>
            </div>
            <div className="row" style={{ fontSize: 14 }}>
              <span className="muted">$PLEDGE reward</span>
              <span style={{ fontWeight: 600, color: "var(--lime)" }}>+{reward} $PLEDGE</span>
            </div>
          </div>
          <div style={{ flex: 1 }} />
          <button
            className="cta"
            onClick={() => {
              const left = loan.debtUsd - repayUsd;
              setRewards(rewards + reward);
              if (left <= 1e-6) {
                setLoan(null);
                setScreen("home");
                setToast(`Paid off. Your ${loanColl.sym} is all yours again.`);
              } else {
                setLoan({ ...loan, debtUsd: left });
                go("loan");
              }
            }}
          >
            Repay {m(repayUsd, loan.asset)}
          </button>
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
