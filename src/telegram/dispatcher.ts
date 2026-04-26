import { Bot } from "grammy";
import { env } from "../config/env";
import type { EnrichedArticle } from "../fetchers/fetcher.types";
import { formatInternal, formatPublic } from "./formatter";

export const bot = new Bot(env.TELEGRAM_BOT_TOKEN);

async function safeSend(chatId: string, text: string): Promise<void> {
  try {
    await bot.api.sendMessage(chatId, text, {
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
    });
  } catch (err) {
    console.error(`❌ Failed to send to ${chatId}: ${(err as Error).message}`);
  }
}

export async function dispatchArticle(article: EnrichedArticle): Promise<void> {
  // Always send to internal team
  await safeSend(env.INTERNAL_CHAT_ID, formatInternal(article));

  // Only send high/medium impact to public channel (if configured)
  if (env.PUBLIC_CHAT_ID && article.impactLevel !== "low") {
    await Bun.sleep(300); // Small delay to avoid Telegram rate limits
    await safeSend(env.PUBLIC_CHAT_ID, formatPublic(article));
  }
}

export async function dispatchBatch(articles: EnrichedArticle[]): Promise<void> {
  for (const article of articles) {
    await dispatchArticle(article);
    await Bun.sleep(500); // Respect Telegram's 30 msg/sec limit
  }
}
