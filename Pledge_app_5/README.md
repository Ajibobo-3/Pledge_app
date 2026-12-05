# PLEDGE

**Don't sell the bag. Pledge it.**

PLEDGE is one-tap borrowing on Solana against JitoSOL, JTO, JUP or a trending Solana meme (BONK, WIF, POPCAT). You get SOL or USDC with a live rate, a health bar and your liquidation price. It should feel like Cash App, not Aave. `$PLEDGE` is the protocol token.

> **Status: preview.** Prices, balances and rates in the app are sample data. Wallet connection and on-chain borrowing are not live yet.

Live at https://pledgeapp-ruddy.vercel.app

## Site

Landing page with nav, hero and app preview, how it works, collateral, liquidation explainer, $PLEDGE, FAQ and footer. Includes favicon and social share image.

## App screens

- **Home**: total bags, active loan with health bar, `$PLEDGE` boost toggle and rewards
- **Pick collateral**: JitoSOL, JTO, JUP and a rotating trending-meme slot (BONK, WIF, POPCAT)
- **Borrow**: USDC or SOL, amount slider and quick chips, live rate, health bar, liquidation price
- **Loan**: what you owe, health, liquidation price
- **Repay**: 25% / 50% / all, with health preview and `$PLEDGE` reward

## Private borrowing

"Borrow privately" (on by default) marks a loan as shielded with [Helius Privacy Rings](https://www.helius.dev/privacy). The loan screen has a My view / Public view toggle: public view shows the wallet address but encrypted asset and amounts, matching how Rings confidential transfers work (private asset and amount, public sender and recipient). In this preview it is UI only; the next step is wiring in the `@heliuslabs/zolana` SDK.

## $PLEDGE in this demo

- Holding `$PLEDGE` takes 1% off every borrow rate (boost toggle)
- Repaying on time earns `$PLEDGE`

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy

Import this repo on [Vercel](https://vercel.com/new). It is a standard Next.js app, so no settings need changing.

## Where the real logic goes

All lending maths and market data live in `lib/pledge.ts`:

- `getMarket()`: swap the mock prices for live oracle prices and a trending feed
- `liveRate()`: swap for the protocol's real utilisation-based rate
- `risk()`: health factor, liquidation price and the "can fall X%" figure

## Risk parameters (demo values)

| Collateral | Max borrow | Liquidation threshold |
|---|---|---|
| JitoSOL | 70% | 78% |
| JTO | 45% | 60% |
| JUP | 35% | 50% |
| Trending meme | 25% | 40% |
