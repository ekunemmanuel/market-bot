import { fetchAllFeeds } from "./src/fetchers/rss.fetcher.ts";
import { fetchWyseMarkets } from "./src/fetchers/wysemarket.fetcher.ts";
import { filterArticles } from "./src/filters/relevance.filter.ts";
import { enrichArticles } from "./src/enrichers/ai.enricher.ts";
import { formatInternal, formatPublic } from "./src/telegram/formatter.ts";

async function test() {
  console.log("Fetching Wysemarket open markets...");
  const markets = await fetchWyseMarkets();
  console.log(`Found ${markets.length} open markets.`);
  console.dir(markets.slice(0, 2), { depth: null }); // Show first 2

  console.log("\nFetching RSS feeds...");
  const articles = await fetchAllFeeds();
  console.log(`Found ${articles.length} articles.`);

  console.log("\nFiltering for relevance...");
  const filtered = filterArticles(articles);
  console.log(`Matched ${filtered.length} relevant articles.`);

  if (filtered.length > 0) {
    console.log("\nEnriching top 3 articles with AI...");
    const enriched = await enrichArticles(filtered.slice(0, 3), markets);

    for (const article of enriched) {
      console.log("\n--- INTERNAL MESSAGE ---");
      console.log(formatInternal(article));
      console.log("\n--- PUBLIC MESSAGE ---");
      console.log(formatPublic(article));
      console.log("------------------------");
    }
  } else {
    console.log("\nNo relevant articles found in this batch.");
  }
}

test().catch(console.error);
