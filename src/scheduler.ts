import cron from "node-cron";
import { fetchAllFeeds } from "./fetchers/rss.fetcher";
import { fetchWyseMarkets } from "./fetchers/wysemarket.fetcher";
import { filterArticles } from "./filters/relevance.filter";
import { hasSeen, markSeen, pruneOld } from "./store/dedupe.store";
import { enrichArticles } from "./enrichers/ai.enricher";
import { dispatchBatch } from "./telegram/dispatcher";
import { setLastPollTime, incrementSeen, getBotPaused } from "./telegram/bot";
import { env } from "./config/env";

async function runPipeline(): Promise<void> {
  if (getBotPaused()) {
    console.log("⏸  Bot is paused, skipping poll.");
    return;
  }

  console.log(`\n🔍 [${new Date().toISOString()}] Starting news poll...`);
  pruneOld();

  try {
    // 1. Fetch news + live Wysemarket markets (in parallel)
    const [raw, markets] = await Promise.all([
      fetchAllFeeds(),
      fetchWyseMarkets(),
    ]);
    console.log(`   📥 Fetched ${raw.length} articles`);

    // 2. Filter by relevance
    const filtered = filterArticles(raw);
    console.log(`   🎯 ${filtered.length} articles matched threshold`);

    // 3. Deduplicate
    const unseen = filtered.filter((a) => !hasSeen(a.id));
    console.log(`   🆕 ${unseen.length} new articles`);

    if (unseen.length === 0) {
      setLastPollTime(new Date());
      return;
    }

    // 4. Mark seen before enrichment (prevents double-send on slow AI calls)
    unseen.forEach((a) => markSeen(a.id));

    // 5. AI enrichment — now receives live markets for cross-referencing
    const enriched = await enrichArticles(unseen, markets);
    console.log(`   🤖 Enriched ${enriched.length} articles`);

    // 6. Dispatch to Telegram
    await dispatchBatch(enriched);
    console.log(`   ✅ Dispatched ${enriched.length} alerts`);

    setLastPollTime(new Date());
    incrementSeen(enriched.length);
  } catch (err) {
    console.error("❌ Pipeline error:", (err as Error).message);
  }
}

export function startScheduler(): void {
  const interval = env.POLL_INTERVAL_MINUTES;
  const cronExpr = `*/${interval} * * * *`;

  console.log(`⏰ Scheduler started — polling every ${interval} minute(s)`);

  // Run immediately on startup
  runPipeline();

  // Then on schedule
  cron.schedule(cronExpr, runPipeline);
}
