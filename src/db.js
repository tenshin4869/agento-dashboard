import sqlite3 from 'sqlite3';
import path from 'path';

const dbPath = path.resolve('data', 'agent.db');
export const db = new sqlite3.Database(dbPath);

export function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

export function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

export function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

export async function initDb() {
  await run(`
    CREATE TABLE IF NOT EXISTS agents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      schedule_cron TEXT NOT NULL,
      timezone TEXT NOT NULL DEFAULT 'Asia/Tokyo',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS agent_runs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agent_key TEXT NOT NULL,
      started_at TEXT NOT NULL,
      ended_at TEXT,
      status TEXT NOT NULL,
      summary TEXT,
      error_message TEXT
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agent_key TEXT NOT NULL,
      level TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      resolved_at TEXT
    )
  `);

  const defaults = [
    ['weather-morning', '毎朝の天気エージェント', '0 9 * * *'],
    ['ai-digest-morning', '毎朝のAI記事ダイジェスト', '0 9 * * *']
  ];

  for (const [key, name, cron] of defaults) {
    await run(
      `INSERT OR IGNORE INTO agents (key, name, schedule_cron, timezone) VALUES (?, ?, ?, 'Asia/Tokyo')`,
      [key, name, cron]
    );
  }
}
