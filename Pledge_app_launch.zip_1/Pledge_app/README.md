# PLEDGE

**Don't sell the bag. Pledge it.**

PLEDGE is one-tap borrowing on Solana against JitoSOL, JTO, JUP or a trending Solana meme (BONK, WIF, POPCAT). You get SOL or USDC with a live rate, a health bar and your liquidation price. It should feel like Cash App, not Aave. `$PLEDGE` is the protocol token.

## What works

- **Wallet connection** (Phantom, Backpack, Solflare and other Wallet Standard wallets), read-only.
- **Live prices** for SOL, JitoSOL, JTO, JUP, BONK, WIF and POPCAT from Helius.
- **Your real balances** once connected; example bags before that.
- **Live borrow quotes**: pick a bag, choose SOL or USDC, set the amount, and see the estimated rate, health bar and liquidation price.
- **Stress test**: drag a price-drop slider to see when a quote would be liquidated. Share the quote with one tap.
- **Private balance** with Helius Privacy Rings (Solana devnet): unlock with one wallet signature, deposit and withdraw SOL, balance decrypted on your device.

PLEDGE gives quotes; it does not open loans or move funds for borrowing. The only transactions the app sends are Privacy Rings deposits and withdrawals that the user signs in their wallet.

## Site

Landing page at `/` (hero with the app embedded, how it works, collateral, liquidation explainer, private balance, $PLEDGE, FAQ) and the full-screen app at `/app`.

## Run locally

```bash
npm install
cp .env.example .env.local   # add your Helius keys
npm run dev
```

## Deploy

Import the repo on Vercel and add the environment variables below. Standard Next.js; `postinstall` copies the Privacy Rings hasher wasm into place.

## Risk parameters

| Collateral | Max borrow | Liquidation threshold |
|---|---|---|
| JitoSOL | 70% | 78% |
| JTO | 45% | 60% |
| JUP | 35% | 50% |
| Trending meme | 25% | 40% |

Quote maths lives in `lib/pledge.ts` (`risk()`, `liveRate()`); token mints in `lib/solana.ts`.

## Backend

| Piece | Where | What it does |
|---|---|---|
| `app/api/prices` | Server | Live USD prices for SOL, JitoSOL, JTO, JUP, BONK, WIF, POPCAT via Helius DAS `getAssetBatch` (cached 30s) |
| `app/api/portfolio` | Server | The connected wallet's SOL and token balances via Helius DAS `getAssetsByOwner` |
| `lib/helius.ts` | Server only | Holds `HELIUS_API_KEY`; never shipped to the browser |
| `lib/wallet.ts` | Browser | Wallet Standard connection (Phantom, Backpack, Solflare...) |
| `lib/privacy.ts` | Browser | Helius Privacy Rings via `@heliuslabs/spr`: derive private keys from one wallet signature, sync and decrypt the private balance locally, deposit and withdraw SOL |
| `lib/solana.ts` | Shared | Token mint addresses (checked against official sources) |

Without keys the site still works: it falls back to sample prices and shows "Private balances aren't switched on".

### Setup on Vercel

1. Create two keys at dashboard.helius.dev: one for mainnet, one for devnet.
2. On the devnet key, add an access rule limiting it to your Vercel domain (it's visible in the browser).
3. In Vercel: Project > Settings > Environment Variables, add `HELIUS_API_KEY` (mainnet key) and `NEXT_PUBLIC_HELIUS_DEVNET_KEY` (devnet key). See `.env.example`.
4. Redeploy.

### Testing private balances

1. Switch your wallet to devnet and get free devnet SOL from a faucet.
2. Open Private balance, tap Unlock (one message signature), then Deposit 0.05 SOL.
3. Refresh, then Withdraw.

Privacy Rings' TypeScript SDK is `0.9.0-alpha`. Private transfers use Solana v1 transactions; if a wallet doesn't support them yet, the app says so.
