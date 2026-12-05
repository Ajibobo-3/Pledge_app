import PledgeApp from "./PledgeApp";

const steps = [
  { n: "01", t: "Pick a bag", d: "Choose JitoSOL, JTO, JUP or whatever Solana meme is trending. Your tokens stay yours." },
  { n: "02", t: "Get a live quote", d: "Slide to how much you need in SOL or USDC. Your rate, health and liquidation price update instantly." },
  { n: "03", t: "Stress-test it", d: "Drag the price-drop slider to see how your bag would hold up. Green is safe, amber means watch it, red means borrow less." },
];

const collateral = [
  { sym: "JitoSOL", name: "Jito Staked SOL", ltv: "70%", tint: "#C6F432", note: "Keeps earning staking rewards while pledged" },
  { sym: "JTO", name: "Jito", ltv: "45%", tint: "#8FD3FF", note: "Jito's governance token" },
  { sym: "JUP", name: "Jupiter", ltv: "35%", tint: "#D9B8FF", note: "The token behind Solana's Jupiter" },
  { sym: "Trending", name: "Meme of the moment", ltv: "25%", tint: "#FFB547", note: "BONK, WIF, POPCAT: the slot rotates with what's hot" },
];

const faqs = [
  { q: "Do I lose my tokens?", a: "No. You pledge them, you don't sell them. Repay what you borrowed and they come straight back to you." },
  { q: "What is the health bar?", a: "It compares what your pledged bag is worth with what you owe. The fuller and greener it is, the safer your loan." },
  { q: "What happens if it goes red?", a: "If your bag's price falls to your liquidation price, part of it is sold to cover the loan. You always see that price up front, and you can repay or add more at any time to stay safe." },
  { q: "Why can I borrow less against memes?", a: "Meme prices move fast. A lower limit gives your loan more room before liquidation, which protects you." },
  { q: "What does Private balance hide?", a: "SOL you move into your private balance is held in Helius Privacy Rings, where amounts are encrypted onchain. Your wallet decrypts them on your device, so you see your balance and everyone else sees encrypted values. Wallet addresses stay public. It runs on Solana devnet." },
  { q: "Is the quote based on real prices?", a: "Yes. Quotes use live Solana token prices and, once you connect, the balances actually in your wallet. Move the price-drop slider to see how your health and liquidation point would change." },
  { q: "What does $PLEDGE do?", a: "Holding it takes 1% off every borrow rate, and repaying on time earns you more of it." },
];

const Logo = () => (
  <span className="logo">
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#C6F432" /><path d="M11 23V9h6.5a4.5 4.5 0 0 1 0 9H11" fill="none" stroke="#0E0F0C" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    PLEDGE
  </span>
);

export default function Page() {
  return (
    <>
      <header className="nav">
        <div className="wrap navrow">
          <a href="#top" aria-label="PLEDGE home"><Logo /></a>
          <nav className="links" aria-label="Main">
            <a href="#how">How it works</a>
            <a href="#collateral">Collateral</a>
            <a href="#privacy">Privacy</a>
            <a href="#token">$PLEDGE</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a className="btn sm" href="/app">Try the app</a>
        </div>
      </header>

      <main id="top">
        <section className="wrap hero">
          <div className="pitch">
            <span className="eyebrow">Borrowing for Solana holders</span>
            <h1>Don&apos;t sell the bag. Pledge it.</h1>
            <p className="lede">See exactly what you can borrow against JitoSOL, JTO, JUP or a trending Solana meme. Live quotes in SOL or USDC, with your rate, a health bar and your liquidation price. It feels like Cash App, not Aave.</p>
            <div className="ctas">
              <a className="btn" href="/app">Try the app</a>
              <a className="btn ghostbtn" href="#how">How it works</a>
            </div>
            <ul className="ticks">
              <li>Keep your upside</li>
              <li>Live quotes from real prices</li>
              <li>Liquidation price always visible</li>
              <li>Private balances with Helius Privacy Rings</li>
            </ul>
          </div>
          <div className="appcol">
            <PledgeApp />
          </div>
        </section>

        <section id="how" className="wrap section">
          <h2>Three taps. No spreadsheets.</h2>
          <p className="sub">Lending apps show you LTV tables and health factors. PLEDGE shows you one bar and one price.</p>
          <div className="grid3">
            {steps.map((s) => (
              <div className="panel" key={s.n}>
                <span className="num">{s.n}</span>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="collateral" className="wrap section">
          <h2>Pledge what you already hold</h2>
          <p className="sub">Each bag has its own borrow limit. Steadier assets let you borrow more.</p>
          <div className="grid4">
            {collateral.map((c) => (
              <div className="panel" key={c.sym}>
                <span className="coinbig" style={{ background: c.tint }}>{c.sym.slice(0, 2)}</span>
                <h3>{c.sym}</h3>
                <p className="muted small">{c.name}</p>
                <div className="ltv"><span className="display">{c.ltv}</span><span className="muted small">max borrow</span></div>
                <p>{c.note}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="wrap section">
          <div className="band">
            <div>
              <h2>Know your line before you cross it</h2>
              <p className="sub" style={{ margin: 0 }}>Every loan shows the exact price your bag can fall to before liquidation, and how far away that is. Move the slider and both update instantly.</p>
            </div>
            <div className="meter" aria-hidden="true">
              <div className="mrow"><span>Health</span><span style={{ color: "#C6F432" }}>Safe · 2.10</span></div>
              <div className="bar"><div style={{ width: "74%", background: "#C6F432" }} /></div>
              <div className="mrow"><span>Liquidation price</span><span>$81.90 per JitoSOL</span></div>
              <div className="mrow muted"><span>JitoSOL can fall 52% before liquidation</span></div>
            </div>
          </div>
        </section>

        <section id="privacy" className="wrap section">
          <div className="privacy">
            <div>
              <span className="powered"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C6F432" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4" /></svg>Powered by Helius Privacy Rings</span>
              <h2 style={{ marginTop: 14 }}>Your balance is your business</h2>
              <p className="sub" style={{ margin: "0 0 20px" }}>Everything onchain is public by default. Move SOL into your PLEDGE private balance and the amount is encrypted, so only you can read it.</p>
              <ul>
                <li>Amounts and assets encrypted onchain</li>
                <li>Settles natively on Solana, no sidechain</li>
                <li>Self-custody: every move needs your signature</li>
                <li>Private by choice: move in and out whenever you like</li>
              </ul>
            </div>
            <div className="views" aria-hidden="true">
              <div className="view">
                <b>You see</b>
                <div className="mrow"><span className="muted">Private balance</span><span>2.50 SOL</span></div>
                <div className="mrow"><span className="muted">Last deposit</span><span>0.25 SOL</span></div>
                <div className="mrow"><span className="muted">Wallet</span><span>7xKp…3Fa9</span></div>
              </div>
              <div className="view">
                <b>Everyone else sees</b>
                <div className="mrow"><span className="muted">Private balance</span><span className="enc">encrypted</span></div>
                <div className="mrow"><span className="muted">Last deposit</span><span className="enc">encrypted</span></div>
                <div className="mrow"><span className="muted">Wallet</span><span>7xKp…3Fa9</span></div>
              </div>
            </div>
          </div>
        </section>

        <section id="token" className="wrap section">
          <h2>$PLEDGE pays you to borrow well</h2>
          <div className="grid2">
            <div className="panel">
              <h3>Boost</h3>
              <p>Hold 500 $PLEDGE and every borrow rate drops by 1%. Turn it on once and forget it.</p>
            </div>
            <div className="panel">
              <h3>Rewards</h3>
              <p>Repay on time and earn $PLEDGE. The better you manage your loans, the more you collect.</p>
            </div>
          </div>
        </section>

        <section id="faq" className="wrap section narrow">
          <h2>Questions</h2>
          {faqs.map((f) => (
            <details className="faq" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section className="wrap section">
          <div className="final">
            <h2>Your bag is worth more than a sell button.</h2>
            <a className="btn" href="/app">Try the app</a>
          </div>
        </section>
      </main>

      <footer className="wrap foot">
        <Logo />
        <p className="muted small">Borrowing against crypto carries risk. If your collateral&apos;s price falls to your liquidation price, part of it can be sold to repay your loan.</p>
        <p className="muted small">Private balances powered by Helius Privacy Rings. © {new Date().getFullYear()} PLEDGE</p>
      </footer>
    </>
  );
}
