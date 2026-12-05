"use client";

// Helius Privacy Rings (Solana Privacy Rings) on devnet, driven from the user's own wallet.
// Flow, per the @heliuslabs/spr README:
//   1. the wallet signs the SDK's derivation message once -> local viewing + nullifier keys
//   2. sync the private wallet from the indexer and decrypt balances locally
//   3. deposit (public -> private) or withdraw (private -> public); the SDK builds the
//      transaction, the user's wallet signs it, we send it and wait for the indexer.
import {
  LocalKeys,
  SOL_MINT,
  Wallet,
  buildDepositTransaction,
  buildWithdrawalTransaction,
  createSprClient,
  initializePoseidon,
  syncWallet,
} from "@heliuslabs/spr";
import { SignedTeePolicy } from "@heliuslabs/spr/client";
import { ed25519DerivationMessage } from "@heliuslabs/spr/keypair";
import { address, getBase64Decoder, getTransactionEncoder, type Base64EncodedWireTransaction, type Signature } from "@solana/kit";
import { signMessage, signTransactionBytes, type ConnectedWallet } from "./wallet";

export const PRIVACY_CHAIN = "solana:devnet" as const;
const DEVNET_RPC = "https://devnet.helius-rpc.com/";

type Client = Awaited<ReturnType<typeof createSprClient>>;

export type PrivateSession = {
  client: Client;
  keys: LocalKeys;
  wallet: Wallet;
  owner: ConnectedWallet;
};

export function privacyConfigured() {
  return !!process.env.NEXT_PUBLIC_HELIUS_DEVNET_KEY;
}

async function makeClient(): Promise<Client> {
  const key = process.env.NEXT_PUBLIC_HELIUS_DEVNET_KEY;
  if (!key) throw new Error("Private balances aren't switched on for this site yet.");
  await initializePoseidon();
  return createSprClient({
    solanaRpcUrl: `${DEVNET_RPC}?api-key=${encodeURIComponent(key)}`,
    ...(process.env.NEXT_PUBLIC_SPR_INDEXER_URL ? { indexerUrl: process.env.NEXT_PUBLIC_SPR_INDEXER_URL } : {}),
    ...(process.env.NEXT_PUBLIC_SPR_PROVER_URL ? { proverUrl: process.env.NEXT_PUBLIC_SPR_PROVER_URL } : {}),
    proverTee: SignedTeePolicy.forNetwork("devnet"),
  });
}

/** Ask the wallet to sign the derivation message, then build local privacy keys. */
export async function openSession(owner: ConnectedWallet): Promise<PrivateSession> {
  const client = await makeClient();
  const message = ed25519DerivationMessage(owner.publicKey as Parameters<typeof ed25519DerivationMessage>[0]);
  const derivationSeed = await signMessage(owner, message);
  try {
    const keys = LocalKeys.fromDerivationSeed({ solanaPublicKey: address(owner.address), derivationSeed }, client.proofService);
    const wallet = new Wallet({ identity: keys.address() });
    return { client, keys, wallet, owner };
  } finally {
    // The signature is secret key material: don't keep it around.
    derivationSeed.fill(0);
  }
}

export async function sync(s: PrivateSession, requireSlot?: bigint) {
  await syncWallet({ wallet: s.wallet, keys: s.keys, client: s.client, ...(requireSlot ? { config: { requireSlot } } : {}) });
  return s.wallet.balance(SOL_MINT).amount; // lamports
}

async function signAndSend(s: PrivateSession, tx: Parameters<ReturnType<typeof getTransactionEncoder>["encode"]>[0]) {
  const bytes = new Uint8Array(getTransactionEncoder().encode(tx));
  const signed = await signTransactionBytes(s.owner, bytes, PRIVACY_CHAIN);
  const wire = getBase64Decoder().decode(signed) as Base64EncodedWireTransaction;
  const signature = (await s.client.solanaRpc.sendTransaction(wire, { encoding: "base64" }).send()) as Signature;
  return s.client.confirmTransaction(signature);
}

/** Public SOL -> private balance. Amount in SOL. Returns the new private balance in lamports. */
export async function depositSol(s: PrivateSession, sol: number) {
  const tx = await buildDepositTransaction({
    client: s.client,
    feePayer: address(s.owner.address),
    recipient: s.keys.address(),
    amount: BigInt(Math.round(sol * 1e9)),
  });
  const slot = await signAndSend(s, tx);
  return sync(s, slot);
}

/** Private balance -> the same wallet's public SOL. Amount in SOL. */
export async function withdrawSol(s: PrivateSession, sol: number) {
  const tx = await buildWithdrawalTransaction({
    client: s.client,
    wallet: s.wallet,
    keys: s.keys,
    feePayer: address(s.owner.address),
    recipient: address(s.owner.address),
    amount: BigInt(Math.round(sol * 1e9)),
  });
  const slot = await signAndSend(s, tx);
  return sync(s, slot);
}

export function closeSession(s: PrivateSession | null) {
  s?.keys.destroy();
}

/** Turn SDK and wallet errors into something a person can act on. */
export function friendlyError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (/reject|denied|cancel/i.test(msg)) return "You cancelled it in your wallet.";
  if (/WALLET_SYNC|INDEXER/.test(msg)) return "Couldn't sync your private balance from Helius. Check your connection and tap Refresh.";
  if (/DERIVATION_SEED/.test(msg)) return "Your wallet's signature couldn't create private keys. Try again, or use a different wallet.";
  if (/fetch|network|Failed to|ECONN|timeout/i.test(msg)) return "Couldn't reach Helius Privacy Rings. Check your connection and try again.";
  if (/insufficient|0x1\b|lamports/i.test(msg)) return "Not enough devnet SOL. Get some free from a devnet faucet and try again.";
  if (/version|unsupported/i.test(msg)) return "Your wallet can't sign this transaction type yet. Try a different wallet.";
  if (/off-?chain|sign.*message/i.test(msg)) return "Your wallet couldn't sign the setup message private balances need.";
  return msg.length > 160 ? msg.slice(0, 157) + "…" : msg;
}
