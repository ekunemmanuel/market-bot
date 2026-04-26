import type { Article, EnrichedArticle } from "../fetchers/fetcher.types.ts";
import { CATEGORIES } from "./categories";
import { env } from "../config/env";

interface MatchResult {
  category: string;
  categoryEmoji: string;
  categoryLabel: string;
  score: number;
  matchedKeywords: string[];
}

function scoreArticle(article: Article): MatchResult | null {
  const text = `${article.title} ${article.summary}`.toLowerCase();
  let bestMatch: MatchResult | null = null;

  for (const cat of CATEGORIES) {
    const matched: string[] = [];
    for (const kw of cat.keywords) {
      if (text.includes(kw.toLowerCase())) {
        matched.push(kw);
      }
    }
    if (matched.length > 0) {
      const score = matched.length;
      if (!bestMatch || score > bestMatch.score) {
        bestMatch = {
          category: cat.key,
          categoryEmoji: cat.emoji,
          categoryLabel: cat.label,
          score,
          matchedKeywords: matched,
        };
      }
    }
  }

  return bestMatch;
}

export function filterArticles(articles: Article[]): Omit<EnrichedArticle, "impactLevel" | "impactStatement" | "suggestedMarket">[] {
  const results: Omit<EnrichedArticle, "impactLevel" | "impactStatement" | "suggestedMarket">[] = [];

  for (const article of articles) {
    const match = scoreArticle(article);
    if (!match || match.score < env.MIN_RELEVANCE_SCORE) continue;

    results.push({
      ...article,
      category: match.category,
      categoryEmoji: match.categoryEmoji,
      categoryLabel: match.categoryLabel,
      relevanceScore: match.score,
      matchedKeywords: match.matchedKeywords,
    });
  }

  return results.sort((a, b) => b.relevanceScore - a.relevanceScore);
}
