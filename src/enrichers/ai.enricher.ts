import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../config/env";
import type { EnrichedArticle, LinkedMarket } from "../fetchers/fetcher.types";
import type { WyseMarket } from "../fetchers/wysemarket.fetcher";

type PreEnriched = Omit<EnrichedArticle, "impactLevel" | "impactStatement" | "suggestedMarket" | "linkedMarkets">;

export interface AiResult {
  impactLevel: "high" | "medium" | "low";
  impactStatement: string;
  suggestedMarket?: string;
  linkedMarkets: LinkedMarket[];
}

let client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI | null {
  if (!env.GEMINI_API_KEY) return null;
  if (!client) client = new GoogleGenerativeAI(env.GEMINI_API_KEY);
  return client;
}

function buildSystemPrompt(markets: WyseMarket[]): string {
  const marketList = markets
    .slice(0, 30) // cap at 30 to keep prompt size manageable
    .map((m, i) => `${i + 1}. "${m.title}" → ${m.url} (Pool: ${m.poolNgn})`)
    .join("\n");

  return `You are a market intelligence analyst for Wysemarket — Nigeria's prediction market platform covering entertainment, politics, sports, and culture.

Current open markets on Wysemarket:
${marketList}

Given a news article, respond ONLY with valid JSON in this exact shape:
{
  "impactLevel": "high" | "medium" | "low",
  "impactStatement": "<one sentence under 20 words: why this matters for prediction markets>",
  "suggestedMarket": "<a sharp YES/NO market title this news could inspire, or null>",
  "linkedMarkets": [
    { "title": "<exact market title from the list above>", "url": "<exact market url>", "poolNgn": "<pool>" }
  ]
}

Rules:
- "high" = breaking news, election results, major celebrity events, CBN policy, Super Eagles results
- "medium" = trending stories, semi-confirmed rumors, upcoming events
- "low" = minor news, soft features, opinion pieces
- linkedMarkets: include only markets from the list that are DIRECTLY affected by this news (max 3)
- If no markets are affected, return linkedMarkets as []
- suggestedMarket: propose a new market if the news isn't already covered`;
}

async function enrichOne(article: PreEnriched, markets: WyseMarket[]): Promise<AiResult> {
  const genAI = getClient();
  if (!genAI) {
    return { impactLevel: "medium", impactStatement: "AI key not configured.", linkedMarkets: [] };
  }

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `${buildSystemPrompt(markets)}\n\nHeadline: ${article.title}\nSummary: ${article.summary}\nSource: ${article.source}`;

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        maxOutputTokens: 300,
        responseMimeType: "application/json",
      },
    });

    const response = await result.response;
    const raw = response.text().trim();
    // Strip markdown code fences if model wraps in \`\`\`json ... \`\`\`
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as AiResult;

    return {
      impactLevel: parsed.impactLevel ?? "medium",
      impactStatement: parsed.impactStatement ?? "",
      suggestedMarket: parsed.suggestedMarket ?? undefined,
      linkedMarkets: Array.isArray(parsed.linkedMarkets) ? parsed.linkedMarkets : [],
    };
  } catch (err) {
    console.warn(`⚠️  AI enrichment failed for "${article.title}": ${(err as Error).message}`);
    return { impactLevel: "medium", impactStatement: "AI enrichment failed.", linkedMarkets: [] };
  }
}

export async function enrichArticles(
  articles: PreEnriched[],
  markets: WyseMarket[]
): Promise<EnrichedArticle[]> {
  const results: EnrichedArticle[] = [];
  const batchSize = 5;

  for (let i = 0; i < articles.length; i += batchSize) {
    const batch = articles.slice(i, i + batchSize);
    const enriched = await Promise.all(
      batch.map(async (a) => {
        const ai = await enrichOne(a, markets);
        return { ...a, ...ai } as EnrichedArticle;
      })
    );
    results.push(...enriched);
    // Add a slightly longer sleep (1s) to respect free tier rate limits
    if (i + batchSize < articles.length) await Bun.sleep(1000);
  }

  return results;
}
