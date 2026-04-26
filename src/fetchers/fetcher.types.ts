export interface LinkedMarket {
  title: string;
  url: string;
  poolNgn: string;
}

export interface Article {
  id: string;
  title: string;
  url: string;
  source: string;
  publishedAt: Date;
  summary: string;
}

export interface EnrichedArticle extends Article {
  category: string;
  categoryEmoji: string;
  categoryLabel: string;
  relevanceScore: number;
  impactLevel: "high" | "medium" | "low";
  impactStatement: string;
  suggestedMarket?: string;
  linkedMarkets: LinkedMarket[];
  matchedKeywords: string[];
}
