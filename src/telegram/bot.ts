import { bot } from "./dispatcher";
export { bot };
import { env } from "../config/env";

let isPaused = false;
let lastPollTime: Date | null = null;
let totalSeen = 0;

export function setLastPollTime(d: Date) { lastPollTime = d; }
export function incrementSeen(n: number) { totalSeen += n; }
export function getBotPaused() { return isPaused; }

export function setupCommands(): void {
  bot.command("start", async (ctx) => {
    await ctx.reply(
      "👋 <b>Wysemarket Intel Bot is live!</b>\n\n" +
      "I monitor Nigerian and African news 24/7 and send you updates on stories that matter for prediction markets.\n\n" +
      "Commands:\n" +
      "/status — bot health & last poll info\n" +
      "/pause — pause alerts\n" +
      "/resume — resume alerts\n" +
      "/test — send a sample alert now",
      { parse_mode: "HTML" }
    );
  });

  bot.command("status", async (ctx) => {
    const lastPoll = lastPollTime
      ? `${lastPollTime.toLocaleTimeString()} (${Math.round((Date.now() - lastPollTime.getTime()) / 1000)}s ago)`
      : "Not yet run";

    await ctx.reply(
      `📊 <b>Bot Status</b>\n\n` +
      `🟢 Status: ${isPaused ? "⏸ Paused" : "▶️ Running"}\n` +
      `🕐 Last poll: ${lastPoll}\n` +
      `📰 Articles processed: ${totalSeen}\n` +
      `⏱ Poll interval: ${env.POLL_INTERVAL_MINUTES} min\n` +
      `🤖 AI enrichment: ${env.GEMINI_API_KEY ? "✅ Enabled" : "❌ Disabled"}\n` +
      `📢 Public channel: ${env.PUBLIC_CHAT_ID ? "✅ Configured" : "⚠️ Not set"}`,
      { parse_mode: "HTML" }
    );
  });

  bot.command("pause", async (ctx) => {
    isPaused = true;
    await ctx.reply("⏸ <b>Alerts paused.</b> Use /resume to restart.", { parse_mode: "HTML" });
  });

  bot.command("resume", async (ctx) => {
    isPaused = false;
    await ctx.reply("▶️ <b>Alerts resumed!</b>", { parse_mode: "HTML" });
  });

  bot.command("test", async (ctx) => {
    const { dispatchArticle } = await import("./dispatcher");
    const sampleArticle = {
      id: "test-001",
      title: "Super Eagles secure AFCON 2025 qualification spot",
      url: "https://www.pulse.ng/sports/football/super-eagles-afcon-qualification",
      source: "Pulse Nigeria",
      publishedAt: new Date(),
      summary: "Nigeria's Super Eagles have officially qualified for AFCON 2025 following a 2-0 win over their opponents.",
      category: "sports",
      categoryEmoji: "⚽",
      categoryLabel: "Sports",
      relevanceScore: 4,
      impactLevel: "high" as const,
      impactStatement: "High-impact result — could drive market activity on Nigeria AFCON qualification markets.",
      suggestedMarket: "Will Nigeria win AFCON 2025?",
      matchedKeywords: ["Super Eagles", "AFCON", "Nigeria Football"],
      linkedMarkets: [], // Fixed missing property
    };
    await dispatchArticle(sampleArticle);
    await ctx.reply("✅ Test alert sent!", { parse_mode: "HTML" });
  });

  bot.catch((err) => {
    console.error("Bot error:", err.message);
  });
}
