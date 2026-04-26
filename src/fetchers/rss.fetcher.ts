import Parser from "rss-parser";
import { createHash } from "crypto";
import type { Article } from "./fetcher.types";
import { RSS_FEEDS } from "../config/feeds";

// Real browser headers — bypasses most 403 bot-blocks
const BROWSER_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  Accept: "application/rss+xml, application/xml, text/xml, application/atom+xml, */*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  "Cache-Control": "no-cache",
};

const parser = new Parser({
  timeout: 12_000,
  headers: BROWSER_HEADERS,
  customFields: {
    item: [["media:content", "mediaContent"]],
  },
});

function hashUrl(url: string): string {
  return createHash("sha256").update(url).digest("hex").slice(0, 16);
}

function normalizeDate(dateStr?: string): Date {
  if (!dateStr) return new Date();
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date() : d;
}

// Filter out articles older than 6 hours
function isFresh(date: Date): boolean {
  return Date.now() - date.getTime() < 6 * 60 * 60 * 1000;
}

async function fetchFeed(feed: { name: string; url: string }): Promise<Article[]> {
  try {
    const result = await parser.parseURL(feed.url);
    return (result.items ?? [])
      .slice(0, 20)
      .map((item) => ({
        id: hashUrl(item.link ?? item.guid ?? item.title ?? ""),
        title: (item.title ?? "").replace(/<[^>]+>/g, "").trim(),
        url: item.link ?? item.guid ?? "",
        source: feed.name,
        publishedAt: normalizeDate(item.pubDate ?? item.isoDate),
        summary: (item.contentSnippet ?? item.content ?? item.summary ?? "")
          .replace(/<[^>]+>/g, "")
          .slice(0, 500),
      }))
      .filter((a) => a.title && a.url && isFresh(a.publishedAt));
  } catch (err) {
    const msg = (err as Error).message;
    // Only warn on unexpected errors, skip common bot-block errors silently
    if (!msg.includes("403") && !msg.includes("404")) {
      console.warn(`⚠️  [${feed.name}] ${msg}`);
    } else {
      console.warn(`⚠️  [${feed.name}] blocked (${msg.includes("403") ? "403" : "404"}) — skipping`);
    }
    return [];
  }
}

export async function fetchAllFeeds(): Promise<Article[]> {
  const results = await Promise.allSettled(RSS_FEEDS.map(fetchFeed));
  const articles: Article[] = [];
  let successCount = 0;

  for (const r of results) {
    if (r.status === "fulfilled") {
      if (r.value.length > 0) successCount++;
      articles.push(...r.value);
    }
  }

  console.log(`   📡 ${successCount}/${RSS_FEEDS.length} feeds returned articles`);

  // Dedupe by id within this batch
  const seen = new Set<string>();
  return articles.filter((a) => {
    if (seen.has(a.id)) return false;
    seen.add(a.id);
    return true;
  });
}
