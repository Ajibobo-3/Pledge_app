"use client";

import { useEffect, useRef, useState } from "react";
import type { ConnectedWallet } from "@/lib/wallet";
import { supportsV1 } from "@/lib/wallet";
import {
  closeSession, depositSol, friendlyError, openSession, privacyConfigured, sync, withdrawSol, type PrivateSession,
} from "@/lib/privacy";

type Busy = "" | "unlock" | "deposit" | "withdraw" | "sync";
const AMOUNTS = [0.05, 0.1, 0.25];

export default function Vault({ owner, onConnect }: { owner: ConnectedWallet | null; onConnect: () => void }) {
  const session = useRef<PrivateSession | null>(null);
  const [lamports, setLamports] = useState<bigint | null>(null);
  const [amt, setAmt] = useState(0.1);
  const [busy, setBusy] = useState<Busy>("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  // A different wallet means different keys: drop the old session.
  useEffect(() => () => { closeSession(session.current); session.current = null; }, [owner?.address]);
  useEffect(() => { setLamports(null); setMsg(""); setErr(""); }, [owner?.address]);

  const run = async (kind: Busy, fn: () => Promise<void>) => {
    setBusy(kind); setErr(""); setMsg("");
    try { await fn(); } catch (e) { setErr(friendlyError(e)); } finally { setBusy(""); }
  };

  const unlock = () => run("unlock", async () => {
    if (!owner) return;
    session.current = await openSession(owner);
    setMsg("Syncing your private balance…");
    setLamports(await sync(session.current));
    setMsg("");
  });
  const refresh = () => run("sync", async () => { if (session.current) setLamports(await sync(session.current)); });
  const deposit = () => run("deposit", async () => {
    if (!session.current) return;
    setLamports(await depositSol(session.current, amt));
    setMsg(`${amt} SOL moved into your private balance.`);
  });
  const withdraw = () => run("withdraw", async () => {
    if (!session.current) return;
    setLamports(await withdrawSol(session.current, amt));
    setMsg(`${amt} SOL moved back to your public wallet.`);
  });

  const sol = lamports === null ? null : Number(lamports) / 1e9;

  return (
    <>
      <div className="card" style={{ gap: 10 }}>
        <div className="row">
          <span className="shieldtag">Helius Privacy Rings</span>
          <span className="devnet">Devnet</span>
        </div>
        <p className="muted small" style={{ margin: 0, lineHeight: 1.5 }}>
          Move SOL into a private balance. Amounts are encrypted onchain, and only your wallet can decrypt them. Wallet addresses stay public.
        </p>
      </div>

      {!privacyConfigured() ? (
        <p className="muted" style={{ margin: 0 }}>Private balances aren&apos;t switched on for this site yet.</p>
      ) : !owner ? (
        <button className="cta" onClick={onConnect}>Connect a wallet</button>
      ) : session.current === null ? (
        <>
          {!supportsV1(owner) && <p className="err" style={{ margin: 0 }}>{owner.wallet.name} doesn&apos;t list support for the transaction type private transfers use. You can still try, or use another wallet.</p>}
          <p className="muted small" style={{ margin: 0, lineHeight: 1.5 }}>Switch your wallet to devnet first. Unlocking asks your wallet to sign one message that creates your private keys on this device. No funds move.</p>
          <button className="cta" disabled={busy !== ""} onClick={unlock}>{busy === "unlock" ? "Check your wallet…" : "Unlock private balance"}</button>
        </>
      ) : (
        <>
          <div className="card" style={{ alignItems: "center", gap: 4 }}>
            <span className="muted small">Private balance</span>
            <span className="display" style={{ fontSize: 40 }}>{sol === null ? "…" : `${sol.toFixed(4)} SOL`}</span>
            <button className="linkbtn" onClick={refresh} disabled={busy !== ""}>{busy === "sync" ? "Syncing…" : "Refresh"}</button>
          </div>
          <div className="chips" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
            {AMOUNTS.map((a) => <button key={a} className="chip" aria-pressed={amt === a} onClick={() => setAmt(a)}>{a} SOL</button>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
            <button className="cta" disabled={busy !== ""} onClick={deposit}>{busy === "deposit" ? "Depositing…" : "Deposit"}</button>
            <button className="cta" style={{ background: "var(--surface-2)", color: "var(--text)" }} disabled={busy !== "" || !sol || sol < amt} onClick={withdraw}>{busy === "withdraw" ? "Withdrawing…" : "Withdraw"}</button>
          </div>
        </>
      )}
      {msg && <p className="muted small" role="status" style={{ margin: 0 }}>{msg}</p>}
      {err && <p className="err" role="alert" style={{ margin: 0 }}>{err}</p>}
    </>
  );
}
