export interface Feed {
  name: string;
  url: string;
  country: "NG" | "GLOBAL";
}

export const RSS_FEEDS: Feed[] = [
  // ── Nigerian Sources ──────────────────────────────────────────
  { name: "Vanguard", url: "https://www.vanguardngr.com/feed/", country: "NG" },
  { name: "Premium Times", url: "https://www.premiumtimesng.com/feed", country: "NG" },
  { name: "Channels TV", url: "https://www.channelstv.com/feed/", country: "NG" },
  { name: "Daily Trust", url: "https://dailytrust.com/feed/", country: "NG" },
  { name: "The Guardian Nigeria", url: "https://guardian.ng/feed/", country: "NG" },
  { name: "SaharaReporters", url: "https://saharareporters.com/rss.xml", country: "NG" },
  { name: "Legit.ng", url: "https://www.legit.ng/rss/all.rss", country: "NG" },
  { name: "NAN Nigeria", url: "https://nan.ng/feed/", country: "NG" },
  { name: "BusinessDay Nigeria", url: "https://businessday.ng/feed", country: "NG" },
  { name: "Naija247News", url: "https://naija247news.com/feed/", country: "NG" },
  // Pulse Nigeria — alternate known working path
  { name: "Pulse Nigeria", url: "https://www.pulse.ng/rss/all.rss", country: "NG" },
  // The Punch — needs browser headers (handled in fetcher)
  { name: "The Punch", url: "https://punchng.com/feed/", country: "NG" },
  // The Nation — needs browser headers (handled in fetcher)
  { name: "The Nation Nigeria", url: "https://thenationonlineng.net/feed/", country: "NG" },

  // ── Africa / Global ───────────────────────────────────────────
  { name: "BBC Africa", url: "https://feeds.bbci.co.uk/news/world/africa/rss.xml", country: "GLOBAL" },
  { name: "BBC Sport Football", url: "https://feeds.bbci.co.uk/sport/football/rss.xml", country: "GLOBAL" },
  { name: "Reuters World", url: "https://feeds.reuters.com/reuters/worldNews", country: "GLOBAL" },
  { name: "AP News Africa", url: "https://rsshub.app/apnews/topics/africa", country: "GLOBAL" },
];
