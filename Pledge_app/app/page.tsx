import PledgeApp from "./PledgeApp";

export default function Page() {
  return (
    <main className="stage">
      <section className="pitch" aria-label="About PLEDGE">
        <h1>Don&apos;t sell the bag. Pledge it.</h1>
        <p>One-tap borrowing against kHYPE, KNTQ, MONTRA or a trending meme. Get HYPE or USDC with a live rate, a health bar and your liquidation price.</p>
        <p className="small">This is a demo with mock prices. No wallet, no real funds.</p>
      </section>
      <PledgeApp />
    </main>
  );
}
