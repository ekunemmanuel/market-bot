import keywords from "../../config/keywords.json";

export interface Category {
  key: string;
  emoji: string;
  label: string;
  keywords: string[];
}

type KeywordsFile = Record<string, { emoji: string; label: string; keywords: string[] }>;

export const CATEGORIES: Category[] = Object.entries(keywords as KeywordsFile).map(
  ([key, val]) => ({ key, emoji: val.emoji, label: val.label, keywords: val.keywords })
);
