"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Category, Market, Position, SEED_MARKETS, Side, Trade, ago, applyBet, cents, compact, fakeWho,
  fmt, pct, positionValue, quote, usd, validQuestion,
} from "@/lib/arena";

type Tab = "markets" | "activity" | "positions" | "ask";
const CATS: ("All" | Category)[] = ["All", "Crypto", "Solana", "Tech"];
const AMOUNTS = [5, 10, 25, 50, 100];
const YES = "#3DDC97";
const NO = "#FF5C7A";

function Spark({ data, color, h = 44 }: { data: number[]; color: string; h?: number }) {
  const w = 300;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - v * h}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height: h, display: "block" }} aria-hidden="true">
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2.2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function OddsBar({ p }: { p: number }) {
  return (
    <div className="odds" aria-hidden="true">
      <div style={{ width: `${p * 100}%`, background: YES }} />
      <div style={{ width: `${(1 - p) * 100}%`, background: NO }} />
    </div>
  );
}

const Icon = {
  grid: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  pulse: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  wallet: <path d="M3 7h18v12H3zM3 7l3-3h12l3 3M16 13h2" />,
  plus: <path d="M12 5v14M5 12h14" />,
  back: <path d="M15 18l-6-6 6-6" />,
};
const Svg = ({ d, size = 22 }: { d: React.ReactNode; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
);

export default function ArenaApp() {
  const [markets, setMarkets] = useState<Market[]>(SEED_MARKETS);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [balance, setBalance] = useState(1000);
  const [holder, setHolder] = useState(true);
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const [tab, setTab] = useState<Tab>("markets");
  const [openId, setOpenId] = useState<string | null>(null);
  const [betSide, setBetSide] = useState<Side | null>(null);
  const [amount, setAmount] = useState(25);
  const [done, setDone] = useState<{ side: Side; amt: number; payout: number; q: string } | null>(null);
  const [now, setNow] = useState(0);
  const [askText, setAskText] = useState("");
  const [askEnds, setAskEnds] = useState("This Friday");
  const [askErr, setAskErr] = useState("");
  const tradeId = useRef(1);
  const marketsRef = useRef(markets);
  marketsRef.current = markets;

  // Live activity: other traders betting, which moves the odds.
  useEffect(() => {
    const t0 = Date.now();
    setNow(t0);
    const seed: Trade[] = Array.from({ length: 6 }, (_, i) => ({
      id: tradeId.current++, mid: SEED_MARKETS[(i * 5) % SEED_MARKETS.length].id, who: fakeWho(i + 3),
      side: i % 3 === 0 ? "NO" : "YES", amt: [20, 150, 45, 300, 12, 75][i], at: t0 - (i + 1) * 23000,
    }));
    setTrades(seed);
    const iv = setInterval(() => {
      const t = Date.now();
      setNow(t);
      const ms = marketsRef.current;
      const i = Math.floor(Math.random() * ms.length);
      const m = ms[i];
      const side: Side = Math.random() < m.p + (Math.random() - 0.5) * 0.3 ? "YES" : "NO";
      const amt = [5, 10, 20, 25, 50, 80, 120, 250, 500][Math.floor(Math.random() * 9)];
      const id = tradeId.current++;
      setTrades((tr) => [{ id, mid: m.id, who: fakeWho(id * 7 + 1), side, amt, at: t }, ...tr].slice(0, 40));
      setMarkets((cur) => cur.map((x) => (x.id === m.id ? applyBet(x, side, amt) : x)));
    }, 2600);
    return () => clearInterval(iv);
  }, []);

  const byId = useMemo(() => Object.fromEntries(markets.map((m) => [m.id, m])), [markets]);
  const shown = markets.filter((m) => cat === "All" || m.cat === cat);
  const open = openId ? byId[openId] : null;
  const q = open && betSide ? quote(open, betSide, amount, holder) : null;
  const portfolio = positions.reduce((s, p) => s + positionValue(p, byId[p.mid]), 0);
  const cost = positions.reduce((s, p) => s + p.cost, 0);

  const openMarket = (id: string) => { setOpenId(id); setBetSide(null); setDone(null); };
  const closeAll = () => { setOpenId(null); setBetSide(null); setDone(null); };

  const placeBet = () => {
    if (!open || !betSide || !q || amount > balance) return;
    const qq = quote(open, betSide, amount, holder);
    setMarkets((ms) => ms.map((m) => (m.id === open.id ? { ...applyBet(m, betSide, amount), p: qq.newYes } : m)));
    setPositions((ps) => {
      const ex = ps.find((p) => p.mid === open.id && p.side === betSide);
      if (ex) return ps.map((p) => (p === ex ? { ...p, shares: p.shares + qq.shares, cost: p.cost + amount } : p));
      return [{ mid: open.id, side: betSide, shares: qq.shares, cost: amount }, ...ps];
    });
    setBalance((b) => b - amount);
    const id = tradeId.current++;
    setTrades((tr) => [{ id, mid: open.id, who: "You", side: betSide, amt: amount, at: Date.now() }, ...tr]);
    setDone({ side: betSide, amt: amount, payout: qq.payout, q: open.q });
    setBetSide(null);
  };

  const cashOut = (pos: Position) => {
    const m = byId[pos.mid];
    const value = positionValue(pos, m) * (1 - (holder ? 0.01 : 0.02));
    setBalance((b) => b + value);
    setPositions((ps) => ps.filter((p) => p !== pos));
    setMarkets((ms) => ms.map((x) => (x.id === m.id ? applyBet(x, pos.side === "YES" ? "NO" : "YES", Math.round(value)) : x)));
  };

  const ask = () => {
    const err = validQuestion(askText);
    setAskErr(err);
    if (err) return;
    const id = "mine-" + Date.now();
    const m: Market = {
      id, q: askText.trim(), cat: "Crypto", p: 0.5, liq: 1500, vol: 0, ends: askEnds, mine: true,
      rules: "Resolves YES if this happens by the end date. Your market goes to review before it opens to everyone.",
      history: Array(40).fill(0.5),
    };
    setMarkets((ms) => [m, ...ms]);
    setAskText("");
    setCat("All");
    setTab("markets");
    openMarket(id);
  };

  const sideBtn = (m: Market, side: Side, big = false) => (
    <button
      className={`sidebtn ${side === "YES" ? "yes" : "no"}${big ? " big" : ""}`}
      onClick={(e) => { e.stopPropagation(); setOpenId(m.id); setDone(null); setBetSide(side); }}
    >
      {side === "YES" ? "Yes" : "No"} {cents(side === "YES" ? m.p : 1 - m.p)}
    </button>
  );

  return (
    <div className="phone" id="app">
      {/* Header */}
      <div className="apphead">
        <span className="wordmark">ARENA</span>
        <span className="bal"><span className="muted">Balance</span> {usd(balance)}</span>
      </div>

      <div className="appbody">
        {tab === "markets" && (
          <div className="screen">
            <div className="ticker" aria-live="off">
              {trades.slice(0, 1).map((t) => (
                <span key={t.id}><b>{t.who}</b> bought <b style={{ color: t.side === "YES" ? YES : NO }}>{t.side}</b> {usd(t.amt)} · {byId[t.mid]?.q}</span>
              ))}
            </div>
            <div className="cats" role="tablist" aria-label="Categories">
              {CATS.map((c) => (
                <button key={c} role="tab" aria-selected={cat === c} className="cat" onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
            {shown.map((m) => (
              <div className="mcard" key={m.id} role="button" tabIndex={0} onClick={() => openMarket(m.id)} onKeyDown={(e) => e.key === "Enter" && openMarket(m.id)}>
                <div className="row">
                  <span className="tag">{m.mine ? "Your market" : m.cat}</span>
                  <span className="muted small">Ends {m.ends}</span>
                </div>
                <div className="row" style={{ alignItems: "flex-start" }}>
                  <h3 className="mq">{m.q}</h3>
                  <span className="bigpct">{pct(m.p)}<small>yes</small></span>
                </div>
                <OddsBar p={m.p} />
                <div className="row">
                  <span className="muted small">{compact(m.vol)} volume</span>
                  <span style={{ display: "flex", gap: 8 }}>{sideBtn(m, "YES")}{sideBtn(m, "NO")}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "activity" && (
          <div className="screen">
            <h2 className="h1">Live activity</h2>
            {trades.map((t) => (
              <button className="act" key={t.id} onClick={() => openMarket(t.mid)}>
                <span className="dotlg" style={{ background: t.side === "YES" ? YES : NO }} />
                <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, textAlign: "left" }}>
                  <span><b>{t.who}</b> bought <b style={{ color: t.side === "YES" ? YES : NO }}>{t.side}</b> · {usd(t.amt)}</span>
                  <span className="muted small">{byId[t.mid]?.q}</span>
                </span>
                <span className="muted small">{now ? ago(now - t.at) : ""}</span>
              </button>
            ))}
          </div>
        )}

        {tab === "positions" && (
          <div className="screen">
            <h2 className="h1">Your positions</h2>
            <div className="card">
              <div className="row"><span className="muted">Positions worth</span><span className="display" style={{ fontSize: 26 }}>{usd(portfolio)}</span></div>
              <div className="row small"><span className="muted">Profit / loss</span><span style={{ color: portfolio - cost >= 0 ? YES : NO, fontWeight: 600 }}>{usd(portfolio - cost)}</span></div>
            </div>
            {positions.length === 0 && <p className="muted" style={{ textAlign: "center", margin: "24px 0" }}>No positions yet. Pick a market and tap Yes or No.</p>}
            {positions.map((pos) => {
              const m = byId[pos.mid];
              const v = positionValue(pos, m);
              return (
                <div className="mcard" key={pos.mid + pos.side}>
                  <div className="row"><span className="tag" style={{ color: pos.side === "YES" ? YES : NO }}>{pos.side}</span><span className="muted small">Ends {m.ends}</span></div>
                  <h3 className="mq">{m.q}</h3>
                  <div className="row small"><span className="muted">Paid {usd(pos.cost)} · pays {usd(pos.shares)} if right</span></div>
                  <div className="row">
                    <span>Worth <b>{usd(v)}</b> <span style={{ color: v - pos.cost >= 0 ? YES : NO }}>({v - pos.cost >= 0 ? "+" : ""}{usd(v - pos.cost)})</span></span>
                    <button className="cashout" onClick={() => cashOut(pos)}>Cash out</button>
                  </div>
                </div>
              );
            })}
            <button className="card boost" onClick={() => setHolder(!holder)} aria-pressed={holder}>
              <span style={{ flex: 1, textAlign: "left", display: "flex", flexDirection: "column", gap: 2 }}>
                <b>$ARENA holder</b>
                <span className="muted small">Fees drop from 2% to 1% on every bet</span>
              </span>
              <span className={`toggle${holder ? " on" : ""}`}><span /></span>
            </button>
          </div>
        )}

        {tab === "ask" && (
          <div className="screen">
            <h2 className="h1">If you can ask it, you can bet it.</h2>
            <p className="muted" style={{ margin: 0 }}>Ask a yes-or-no question. You earn 0.5% of every bet on markets you create.</p>
            <label htmlFor="askq" className="muted small" style={{ fontWeight: 600 }}>Your question</label>
            <textarea id="askq" className="input" rows={3} maxLength={140} placeholder="Will SOL flip $250 before New Year?" value={askText} onChange={(e) => { setAskText(e.target.value); setAskErr(""); }} />
            {askErr && <p className="err" role="alert">{askErr}</p>}
            <span className="muted small" style={{ fontWeight: 600 }}>Ends</span>
            <div className="cats">
              {["Tonight", "This Friday", "End of month", "Dec 31"].map((e) => (
                <button key={e} className="cat" aria-selected={askEnds === e} onClick={() => setAskEnds(e)}>{e}</button>
              ))}
            </div>
            <span className="muted small" style={{ fontWeight: 600 }}>Need ideas?</span>
            {["SOL above $250 by New Year?", "Will WIF flip BONK by market cap this month?", "BTC dominance above 60% on Friday?"].map((s) => (
              <button key={s} className="idea" onClick={() => { setAskText(s); setAskErr(""); }}>{s}</button>
            ))}
            <div style={{ flex: 1 }} />
            <button className="cta" onClick={ask}>Create market</button>
          </div>
        )}
      </div>

      <nav className="tabs" aria-label="App">
        {([["markets", "Markets", Icon.grid], ["activity", "Activity", Icon.pulse], ["positions", "Positions", Icon.wallet], ["ask", "Ask", Icon.plus]] as const).map(([k, l, d]) => (
          <button key={k} aria-current={tab === k ? "page" : undefined} className={tab === k ? "on" : ""} onClick={() => { closeAll(); setTab(k); }}>
            <Svg d={d} />{l}
          </button>
        ))}
      </nav>

      {/* Market detail */}
      {open && (
        <div className="sheet">
          <div className="screen">
            <div className="row">
              <button className="back" onClick={closeAll} aria-label="Back"><Svg d={Icon.back} size={20} /></button>
              <span className="muted small">{compact(open.vol)} volume · Ends {open.ends}</span>
            </div>
            <h2 className="h1" style={{ fontSize: 28 }}>{open.q}</h2>
            <div className="row" style={{ alignItems: "baseline" }}>
              <span className="display" style={{ fontSize: 48, color: YES }}>{pct(open.p)}</span>
              <span className="muted">chance of YES</span>
            </div>
            <div className="card" style={{ padding: 14 }}>
              <Spark data={open.history} color={YES} h={70} />
              <span className="muted small">Live odds</span>
            </div>
            <div className="card" style={{ gap: 6 }}>
              <b style={{ fontSize: 14 }}>How it resolves</b>
              <span className="muted small" style={{ lineHeight: 1.5 }}>{open.rules}</span>
            </div>
            <b style={{ fontSize: 15 }}>Recent bets</b>
            {trades.filter((t) => t.mid === open.id).slice(0, 5).map((t) => (
              <div className="row small" key={t.id}>
                <span><b>{t.who}</b> · <span style={{ color: t.side === "YES" ? YES : NO, fontWeight: 700 }}>{t.side}</span> {usd(t.amt)}</span>
                <span className="muted">{now ? ago(now - t.at) : ""}</span>
              </div>
            ))}
            {trades.filter((t) => t.mid === open.id).length === 0 && <span className="muted small">No bets yet. Be first.</span>}
            <div style={{ flex: 1 }} />
            <div style={{ display: "flex", gap: 10 }}>{sideBtn(open, "YES", true)}{sideBtn(open, "NO", true)}</div>
          </div>

          {/* Bet sheet */}
          {betSide && q && (
            <div className="overlay" onClick={() => setBetSide(null)}>
              <div className="betsheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={`Bet ${betSide}`}>
                <div className="grab" />
                <div className="seg">
                  {(["YES", "NO"] as Side[]).map((s) => (
                    <button key={s} aria-pressed={betSide === s} className={s === "YES" ? "yes" : "no"} onClick={() => setBetSide(s)}>
                      {s === "YES" ? "Yes" : "No"} {cents(s === "YES" ? open.p : 1 - open.p)}
                    </button>
                  ))}
                </div>
                <div className="big">{usd(amount)}</div>
                <div className="chips">
                  {AMOUNTS.map((a) => (
                    <button key={a} className="chip" aria-pressed={amount === a} onClick={() => setAmount(a)}>${a}</button>
                  ))}
                </div>
                <div className="card" style={{ gap: 10 }}>
                  <div className="row"><span className="muted">If {betSide === "YES" ? "Yes" : "No"} wins, you get</span><b style={{ fontSize: 20, color: betSide === "YES" ? YES : NO }}>{usd(q.payout)}</b></div>
                  <div className="row small"><span className="muted">Profit</span><span>+{usd(q.profit)}</span></div>
                  <div className="row small"><span className="muted">Avg price</span><span>{fmt(q.avg * 100, 1)}¢</span></div>
                  <div className="row small"><span className="muted">Fee {holder ? "($ARENA 1%)" : "(2%)"}</span><span>{usd(q.fee)}</span></div>
                  <div className="row small"><span className="muted">Odds after your bet</span><span>{pct(q.newYes)} yes</span></div>
                </div>
                <button className="cta" disabled={amount > balance} onClick={placeBet}>
                  {amount > balance ? "Not enough balance" : `Bet ${usd(amount)} on ${betSide === "YES" ? "Yes" : "No"}`}
                </button>
              </div>
            </div>
          )}

          {/* Confirmation */}
          {done && (
            <div className="overlay center">
              <div className="donecard" role="status">
                <div className="check" style={{ background: done.side === "YES" ? YES : NO }}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#0B0B10" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                </div>
                <h3 className="h1" style={{ fontSize: 26 }}>You&apos;re in</h3>
                <p className="muted" style={{ margin: 0, lineHeight: 1.5 }}>{usd(done.amt)} on {done.side === "YES" ? "Yes" : "No"}. If you&apos;re right, you get {usd(done.payout)}.</p>
                <button className="cta" onClick={() => { closeAll(); setTab("positions"); }}>See my positions</button>
                <button className="ghost" onClick={() => setDone(null)}>Keep browsing</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
