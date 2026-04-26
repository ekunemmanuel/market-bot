import { z } from "zod";

const envSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().min(1, "TELEGRAM_BOT_TOKEN is required"),
  INTERNAL_CHAT_ID: z.string().min(1, "INTERNAL_CHAT_ID is required"),
  PUBLIC_CHAT_ID: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  NEWSAPI_KEY: z.string().optional(),
  POLL_INTERVAL_MINUTES: z.string().default("5").transform(Number),
  MIN_RELEVANCE_SCORE: z.string().default("2").transform(Number),
  GEMINI_API_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
