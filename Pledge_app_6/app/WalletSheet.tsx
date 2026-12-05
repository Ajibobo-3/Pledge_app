"use client";

import type { Wallet } from "@wallet-standard/base";
import { short, type ConnectedWallet } from "@/lib/wallet";

export default function WalletSheet({
  wallets, connected, error, onConnect, onDisconnect, onClose,
}: {
  wallets: readonly Wallet[];
  connected: ConnectedWallet | null;
  error: string;
  onConnect: (w: Wallet) => void;
  onDisconnect: () => void;
  onClose: () => void;
}) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label="Wallet" onClick={(e) => e.stopPropagation()}>
        <div className="row">
          <h2 className="h1" style={{ fontSize: 22 }}>{connected ? "Your wallet" : "Connect a wallet"}</h2>
          <button className="back" onClick={onClose} aria-label="Close">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        {connected ? (
          <>
            <div className="card" style={{ background: "var(--bg)" }}>
              <div className="row small"><span className="muted">Connected with</span><b>{connected.wallet.name}</b></div>
              <div className="row small"><span className="muted">Address</span><span style={{ fontFamily: "ui-monospace, monospace" }}>{short(connected.address)}</span></div>
            </div>
            <button className="cta" style={{ background: "var(--surface-2)", color: "var(--text)" }} onClick={() => { onDisconnect(); onClose(); }}>Disconnect</button>
          </>
        ) : wallets.length === 0 ? (
          <p className="muted" style={{ margin: 0, lineHeight: 1.5 }}>No Solana wallet found in this browser. Install Phantom, Backpack or Solflare, then reload this page.</p>
        ) : (
          <>
            <p className="muted small" style={{ margin: 0, lineHeight: 1.5 }}>PLEDGE reads your balances. It never asks for your seed phrase.</p>
            {wallets.map((w) => (
              <button key={w.name} className="walletrow" onClick={() => onConnect(w)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.icon} alt="" width={32} height={32} />
                <span>{w.name}</span>
              </button>
            ))}
          </>
        )}
        {error && <p className="err" role="alert">{error}</p>}
      </div>
    </div>
  );
}
