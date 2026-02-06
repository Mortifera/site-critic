import Database from "better-sqlite3";
import path from "path";
import { Job, JobStatus } from "./types";

const DB_PATH = path.join(process.cwd(), "data", "sitecritic.db");

let db: Database.Database | null = null;

function getDb(): Database.Database {
  if (!db) {
    const fs = require("fs");
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.exec(`
      CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        device TEXT NOT NULL DEFAULT 'desktop',
        depth TEXT NOT NULL DEFAULT 'quick',
        status TEXT NOT NULL DEFAULT 'pending',
        video_url TEXT,
        analysis TEXT,
        error TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);
  }
  return db;
}

export function createJob(
  id: string,
  url: string,
  device: string,
  depth: string
): Job {
  const db = getDb();
  db.prepare(
    `INSERT INTO jobs (id, url, device, depth, status) VALUES (?, ?, ?, ?, 'pending')`
  ).run(id, url, device, depth);
  return getJob(id)!;
}

export function getJob(id: string): Job | null {
  const db = getDb();
  const row = db.prepare(`SELECT * FROM jobs WHERE id = ?`).get(id) as
    | Job
    | undefined;
  return row ?? null;
}

export function updateJobStatus(id: string, status: JobStatus): void {
  const db = getDb();
  db.prepare(
    `UPDATE jobs SET status = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(status, id);
}

export function updateJobVideo(id: string, videoUrl: string): void {
  const db = getDb();
  db.prepare(
    `UPDATE jobs SET video_url = ?, status = 'analyzing', updated_at = datetime('now') WHERE id = ?`
  ).run(videoUrl, id);
}

export function updateJobAnalysis(id: string, analysis: string): void {
  const db = getDb();
  db.prepare(
    `UPDATE jobs SET analysis = ?, status = 'complete', updated_at = datetime('now') WHERE id = ?`
  ).run(analysis, id);
}

export function updateJobError(id: string, error: string): void {
  const db = getDb();
  db.prepare(
    `UPDATE jobs SET error = ?, status = 'failed', updated_at = datetime('now') WHERE id = ?`
  ).run(error, id);
}
