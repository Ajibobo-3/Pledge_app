import ArenaApp from "./ArenaApp";

const steps = [
  { n: "01", t: "Ask anything", d: "If it has a yes-or-no answer and a date, it can be a market. Ask it and you earn a cut of every bet on it." },
  { n: "02", t: "Pick a side", d: "Yes or No. The price is the crowd's odds: Yes at 38¢ means a 38% chance. Every share pays $1 if you're right." },
  { n: "03", t: "Cash out or collect", d: "Odds move live as people bet. Sell early to lock in a gain, or hold until the market settles." },
];

const examples = [
  { q: "SOL above $200 on Friday?", p: 0.38, tag: "Solana" },
  { q: "SpaceX IPO in 2026?", p: 0.22, tag: "Tech" },
  { q: "BONK still the #1 Solana meme this week?", p: 0.64, tag: "Solana" },
];

const faqs = [
  { q: "How do the odds work?", a: "Each side trades between 1¢ and 99¢. The price is the crowd's estimate of the chance it happens. If you're right, every share you hold pays $1." },
  { q: "Who decides the result?", a: "Every market shows how it resolves and which public source it uses, before you bet. Results follow that rule, nothing else." },
  { q: "Can I get out before the end?", a: "Yes. Cash out any time at the current odds. You might lock in a profit, or cut a loss." },
  { q: "Can I create my own market?", a: "Yes. Ask a yes-or-no question with an end date. It's checked for a clear rule and source, then goes live. You earn 0.5% of every bet on it." },
  { q: "What does $ARENA do?", a: "Holding $ARENA cuts your fee from 2% to 1% on every bet. Market creators also earn their share in $ARENA." },
];

const Logo = () => (
  <span className="logo">
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#8B7CFF" /><path d="M9 23l7-14 7 14M11.8 18h8.4" fill="none" stroke="#0B0B10" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
    ARENA
  </span>
);

export default function Page() {
  return (
    <>
      <header className="nav">
        <div className="wrap navrow">
          <a href="#top" aria-label="ARENA home"><Logo /></a>
          <nav className="links" aria-label="Main">
            <a href="#how">How it works</a>
            <a href="#markets">Markets</a>
            <a href="#token">$ARENA</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a className="btn sm" href="#app">Try the app</a>
        </div>
      </header>

      <main id="top">
        <section className="wrap hero">
          <div className="pitch">
            <span className="eyebrow">Event markets on Solana</span>
            <h1>If you can ask it, <span>you can bet it.</span></h1>
            <p className="lede">Yes-or-no event cards with live odds and a live feed of what everyone is betting. SOL above $X Friday? SpaceX IPO in 2026? BONK still the #1 meme this week? Pick a side in one tap.</p>
            <div className="ctas">
              <a className="btn" href="#app">Try the app</a>
              <a className="btn ghostbtn" href="#how">How it works</a>
            </div>
            <ul className="ticks">
              <li>Live odds</li>
              <li>Cash out any time</li>
              <li>Create your own markets</li>
            </ul>
          </div>
          <div className="appcol">
            <span className="preview">Preview · live markets launch soon</span>
            <ArenaApp />
          </div>
        </section>

        <section id="how" className="wrap section">
          <h2>Three steps. Plain odds.</h2>
          <p className="sub">No strike prices, no expiries to decode. Just a question, two buttons and the crowd&apos;s live odds.</p>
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

        <section id="markets" className="wrap section">
          <h2>What people are asking</h2>
          <p className="sub">Crypto, Solana, tech and culture. If it ends with a question mark and a date, it belongs here.</p>
          <div className="grid3">
            {examples.map((e) => (
              <div className="ex" key={e.q}>
                <span className="tag">{e.tag}</span>
                <h3>{e.q}</h3>
                <div className="odds"><div style={{ width: `${e.p * 100}%`, background: "#3DDC97" }} /><div style={{ width: `${(1 - e.p) * 100}%`, background: "#FF5C7A" }} /></div>
                <div className="row">
                  <span className="sidebtn yes" style={{ display: "inline-flex", alignItems: "center" }}>Yes {Math.round(e.p * 100)}¢</span>
                  <span className="sidebtn no" style={{ display: "inline-flex", alignItems: "center" }}>No {100 - Math.round(e.p * 100)}¢</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="wrap section">
          <div className="vs">
            <div>
              <h3>Events, not price options</h3>
              <ul>
                <li>One question, one answer: yes or no</li>
                <li>Covers anything with a clear result, not just prices</li>
                <li>Max loss is what you put in</li>
              </ul>
            </div>
            <div>
              <h3>Social by default</h3>
              <ul>
                <li>Live feed of every bet as it lands</li>
                <li>Watch the odds move in real time</li>
                <li>Ask a question, share it, earn from it</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="token" className="wrap section">
          <h2>$ARENA rewards the people who play</h2>
          <div className="grid2">
            <div className="panel">
              <h3>Half-price fees</h3>
              <p>Hold $ARENA and your fee drops from 2% to 1% on every bet.</p>
            </div>
            <div className="panel">
              <h3>Creator rewards</h3>
              <p>Ask a question that takes off and earn 0.5% of every bet placed on it, paid in $ARENA.</p>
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
            <h2>Got a hunch? Put it in the ARENA.</h2>
            <a className="btn" href="#app">Try the app</a>
          </div>
        </section>
      </main>

      <footer className="wrap foot">
        <Logo />
        <p className="muted small">Only bet what you can afford to lose. Event markets are not available everywhere, so check the rules where you live. 18+.</p>
        <p className="muted small">© {new Date().getFullYear()} ARENA</p>
      </footer>
    </>
  );
}
