"use client";

import { useEffect, useState } from "react";
import type { LivePortfolio, LivePrices } from "./solana";

export type LiveStatus = "loading" | "live" | "offline";

/** Live prices for every PLEDGE token, refreshed every 30s. Falls back to samples when the backend isn't set up. */
export function usePrices() {
  const [prices, setPrices] = useState<LivePrices | null>(null);
  const [status, setStatus] = useState<LiveStatus>("loading");
  useEffect(() => {
    let stop = false;
    const load = async () => {
      try {
        const r = await fetch("/api/prices");
        if (!r.ok) throw new Error(String(r.status));
        const { prices } = (await r.json()) as { prices: LivePrices };
        if (!stop && Object.keys(prices).length) { setPrices(prices); setStatus("live"); }
        else if (!stop) setStatus("offline");
      } catch { if (!stop) setStatus("offline"); }
    };
    load();
    const t = setInterval(load, 30_000);
    return () => { stop = true; clearInterval(t); };
  }, []);
  return { prices, status };
}

/** The connected wallet's real balances. `null` while loading or disconnected. */
export function usePortfolio(owner: string | null) {
  const [portfolio, setPortfolio] = useState<LivePortfolio | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    setPortfolio(null);
    setError(false);
    if (!owner) return;
    let stop = false;
    fetch(`/api/portfolio?owner=${encodeURIComponent(owner)}`)
      .then(async (r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
      .then(({ portfolio }) => { if (!stop) setPortfolio(portfolio); })
      .catch(() => { if (!stop) setError(true); });
    return () => { stop = true; };
  }, [owner]);
  return { portfolio, error };
}
