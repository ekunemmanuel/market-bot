import { Database } from "bun:sqlite";
import { mkdirSync } from "fs";

mkdirSync("./data", { recursive: true });

const db = new Database("./data/seen.db");

db.run(`
  CREATE TABLE IF NOT EXISTS seen_articles (
    id TEXT PRIMARY KEY,
    seen_at INTEGER NOT NULL
  )
`);

const TTL_MS = 48 * 60 * 60 * 1000; // 48 hours

export function hasSeen(id: string): boolean {
  const row = db.query<{ id: string }, string>("SELECT id FROM seen_articles WHERE id = ?").get(id);
  return row !== null;
}

export function markSeen(id: string): void {
  db.run("INSERT OR IGNORE INTO seen_articles (id, seen_at) VALUES (?, ?)", [id, Date.now()]);
}

export function pruneOld(): void {
  const cutoff = Date.now() - TTL_MS;
  db.run("DELETE FROM seen_articles WHERE seen_at < ?", [cutoff]);
}
