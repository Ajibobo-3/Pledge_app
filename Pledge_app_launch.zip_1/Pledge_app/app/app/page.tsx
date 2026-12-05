import type { Metadata } from "next";
import Link from "next/link";
import PledgeApp from "../PledgeApp";

export const metadata: Metadata = { title: "PLEDGE app" };

export default function AppPage() {
  return (
    <main className="appstage">
      <Link href="/" className="appback" aria-label="Back to the PLEDGE website">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        pledge
      </Link>
      <PledgeApp />
    </main>
  );
}
