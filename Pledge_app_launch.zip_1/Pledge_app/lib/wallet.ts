"use client";

// Minimal Solana wallet connection over the Wallet Standard (Phantom, Backpack,
// Solflare and other modern wallets register themselves; no adapters needed).
import { useCallback, useEffect, useState } from "react";
import { getWallets } from "@wallet-standard/app";
import type { Wallet, WalletAccount } from "@wallet-standard/base";
import { StandardConnect, StandardDisconnect, type StandardConnectFeature, type StandardDisconnectFeature } from "@wallet-standard/features";
import {
  SolanaSignMessage,
  SolanaSignTransaction,
  type SolanaSignMessageFeature,
  type SolanaSignTransactionFeature,
} from "@solana/wallet-standard-features";

export type ConnectedWallet = {
  wallet: Wallet;
  account: WalletAccount;
  address: string;
  /** Raw 32-byte Ed25519 public key. */
  publicKey: Uint8Array;
};

function isSolanaWallet(w: Wallet) {
  return StandardConnect in w.features && SolanaSignTransaction in w.features && w.chains.some((c) => c.startsWith("solana:"));
}

export function useSolanaWallet() {
  const [wallets, setWallets] = useState<readonly Wallet[]>([]);
  const [connected, setConnected] = useState<ConnectedWallet | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const api = getWallets();
    const refresh = () => setWallets(api.get().filter(isSolanaWallet));
    refresh();
    const offA = api.on("register", refresh);
    const offB = api.on("unregister", refresh);
    return () => { offA(); offB(); };
  }, []);

  const connect = useCallback(async (wallet: Wallet) => {
    setError("");
    try {
      const feature = (wallet.features as StandardConnectFeature)[StandardConnect];
      const { accounts } = await feature.connect();
      const account = accounts.find((a) => a.chains.some((c) => c.startsWith("solana:"))) ?? accounts[0];
      if (!account) throw new Error("No Solana account was shared.");
      setConnected({ wallet, account, address: account.address, publicKey: new Uint8Array(account.publicKey) });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't connect.");
    }
  }, []);

  const disconnect = useCallback(async () => {
    const w = connected?.wallet;
    setConnected(null);
    if (w && StandardDisconnect in w.features) {
      try { await (w.features as StandardDisconnectFeature)[StandardDisconnect].disconnect(); } catch { /* wallet already gone */ }
    }
  }, [connected]);

  return { wallets, connected, connect, disconnect, error };
}

export async function signMessage(c: ConnectedWallet, message: Uint8Array): Promise<Uint8Array> {
  if (!(SolanaSignMessage in c.wallet.features)) throw new Error(`${c.wallet.name} can't sign messages.`);
  const [out] = await (c.wallet.features as SolanaSignMessageFeature)[SolanaSignMessage].signMessage({ account: c.account, message });
  return out.signature;
}

/** True when the wallet says it can sign Solana v1 transactions, which private transfers use. */
export function supportsV1(c: ConnectedWallet) {
  const f = (c.wallet.features as Partial<SolanaSignTransactionFeature>)[SolanaSignTransaction];
  return !!f?.supportedTransactionVersions.includes(1);
}

export async function signTransactionBytes(c: ConnectedWallet, transaction: Uint8Array, chain: `solana:${string}`): Promise<Uint8Array> {
  const f = (c.wallet.features as SolanaSignTransactionFeature)[SolanaSignTransaction];
  const [out] = await f.signTransaction({ account: c.account, transaction, chain });
  return out.signedTransaction;
}

export const short = (a: string) => a.slice(0, 4) + "…" + a.slice(-4);
