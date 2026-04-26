import type { EnrichedArticle } from "../fetchers/fetcher.types.ts";

const IMPACT_ICONS: Record<string, string> = {
  high: "🔴",
  medium: "🟡",
  low: "🟢",
};

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function timeAgo(date: Date): string {
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
}

/** Internal team message — full detail + market links + suggested market */
export function formatInternal(article: EnrichedArticle): string {
  const icon = IMPACT_ICONS[article.impactLevel] ?? "⚪";
  const age = timeAgo(article.publishedAt);
  const tags = article.matchedKeywords
    .slice(0, 4)
    .map((k) => `#${k.replace(/\s+/g, "")}`)
    .join(" ");

  let msg = `${icon} <b>${article.impactLevel.toUpperCase()} · ${article.categoryEmoji} ${article.categoryLabel}</b>\n\n`;
  msg += `📰 <b>${escapeHtml(article.title)}</b>\n\n`;
  msg += `🗓 ${escapeHtml(article.source)} · ${age}\n`;
  msg += `🔗 <a href="${article.url}">Read full article</a>\n`;

  if (article.impactStatement) {
    msg += `\n💡 <i>${escapeHtml(article.impactStatement)}</i>\n`;
  }

  // Linked open markets
  if (article.linkedMarkets?.length > 0) {
    msg += `\n📊 <b>Affected Wysemarket markets:</b>\n`;
    for (const m of article.linkedMarkets) {
      msg += `  • <a href="${m.url}">${escapeHtml(m.title)}</a> (Pool: ${m.poolNgn})\n`;
    }
  }

  // Suggested new market
  if (article.suggestedMarket) {
    msg += `\n🏪 <b>New market idea:</b> <i>${escapeHtml(article.suggestedMarket)}</i>\n`;
  }

  msg += `\n🏷 ${tags}`;
  msg += `\n─────────────\n⚡ <i>Wysemarket Intel</i>`;

  return msg;
}

/** Public channel message — clean, user-facing, with trade CTA */
export function formatPublic(article: EnrichedArticle): string {
  const icon = IMPACT_ICONS[article.impactLevel] ?? "⚪";
  const age = timeAgo(article.publishedAt);
  const tags = article.matchedKeywords
    .slice(0, 4)
    .map((k) => `#${k.replace(/\s+/g, "")}`)
    .join(" ");

  let msg = `${icon} <b>${article.categoryEmoji} ${article.categoryLabel}</b>\n\n`;
  msg += `📰 <b>${escapeHtml(article.title)}</b>\n`;
  msg += `<i>${escapeHtml(article.source)} · ${age}</i>\n`;

  if (article.impactStatement) {
    msg += `\n${escapeHtml(article.impactStatement)}\n`;
  }

  if (article.linkedMarkets?.length > 0) {
    msg += `\n🎯 <b>Trade the outcome:</b>\n`;
    for (const m of article.linkedMarkets) {
      msg += `  👉 <a href="${m.url}">${escapeHtml(m.title)}</a>\n`;
    }
  } else {
    msg += `\n👉 <a href="https://app.wysemarket.com/">Trade on Wysemarket</a>\n`;
  }

  msg += `\n${tags}`;

  return msg;
}
