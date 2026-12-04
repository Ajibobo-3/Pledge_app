# ARENA

**If you can ask it, you can bet it.**

ARENA is yes-or-no event markets on Solana: cards like "SOL above $X Friday?", "SpaceX IPO in 2026?" or "BONK still the #1 Solana meme this week?", with live odds and a live activity feed. These are events, not price options. `$ARENA` is the protocol token.

> **Status: preview.** Markets, odds, balances and activity in the app are sample data. Wallets and real-money betting are not live.

## Site

Landing page with nav, hero and app preview, how it works, example markets, events vs options, $ARENA, FAQ and footer. Includes favicon and social share image.

## App screens

- **Markets**: category filter, live ticker, cards with odds bar, Yes/No buttons
- **Market detail**: live odds chart, resolution rule, recent bets
- **Bet sheet**: amount chips, payout if right, profit, average price, fee, odds after your bet
- **Activity**: live feed of every bet
- **Positions**: value, profit/loss, cash out, $ARENA holder fee toggle
- **Ask**: create a yes-or-no market with an end date

## $ARENA in this preview

- Holders pay a 1% fee instead of 2%
- Market creators earn 0.5% of volume on markets they ask

## Run locally

```bash
npm install
npm run dev
```

## Deploy

Import this repo on [Vercel](https://vercel.com/new). Standard Next.js, no settings needed.

## Where the real logic goes

`lib/arena.ts` holds the sample markets and the maths:

- `SEED_MARKETS`: swap for a real market feed
- `quote()` / `applyBet()`: simple depth-based pricing; swap for the real market maker (for example an LMSR or order book)
- `validQuestion()`: the basic checks for user-created markets
