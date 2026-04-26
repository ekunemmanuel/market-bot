import axios from "axios";

export interface WyseMarket {
  slug: string;
  title: string;
  url: string;
  options: { label: string; chance: number }[];
  poolNgn: string;
  traders: number;
}

// In-memory cache: refresh every 10 minutes
let cachedMarkets: WyseMarket[] = [];
let lastFetchedAt = 0;
const CACHE_TTL_MS = 10 * 60 * 1000;

export async function fetchWyseMarkets(): Promise<WyseMarket[]> {
  if (Date.now() - lastFetchedAt < CACHE_TTL_MS && cachedMarkets.length > 0) {
    return cachedMarkets;
  }

  try {
    const { data } = await axios.get<{ markets: any[] }>("https://app.wysemarket.com/api/v1/markets", {
      timeout: 15_000,
    });

    const markets: WyseMarket[] = (data.markets || []).map((m: any) => {
      const options = (m.outcomes || []).map((label: string) => ({
        label,
        chance: Math.round((m.current_prices?.[label] ?? 0) * 100)
      }));
      
      const poolBalance = m.pool_balance || 0;
      let poolNgn = `₦${poolBalance}`;
      if (poolBalance >= 1000000) {
        poolNgn = `₦${(poolBalance / 1000000).toFixed(2)}M`;
      } else if (poolBalance >= 1000) {
        poolNgn = `₦${(poolBalance / 1000).toFixed(2)}K`;
      }

      return {
        slug: m.slug,
        title: m.title,
        url: `https://app.wysemarket.com/markets/${m.slug}`,
        options,
        poolNgn,
        traders: m.trade_count || 0,
      };
    });

    // Dedupe by slug
    const seen = new Set<string>();
    const unique = markets.filter((m) => {
      if (seen.has(m.slug)) return false;
      seen.add(m.slug);
      return true;
    });

    console.log(`   🏪 Fetched ${unique.length} open Wysemarket markets via API`);
    cachedMarkets = unique;
    lastFetchedAt = Date.now();
    return unique;
  } catch (err) {
    console.warn(`⚠️  Wysemarket fetch failed: ${(err as Error).message}`);
    return cachedMarkets; // return stale cache on error
  }
}
