import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const databasePath = resolve(process.cwd(), "data", "chess.db");
mkdirSync(dirname(databasePath), { recursive: true });

export const db = new Database(databasePath);
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.pragma("busy_timeout = 5000");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL COLLATE NOCASE UNIQUE,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS games (
    id TEXT PRIMARY KEY,
    owner_user_id INTEGER NOT NULL,
    white_name TEXT NOT NULL,
    black_name TEXT NOT NULL,
    initial_fen TEXT NOT NULL,
    moves_json TEXT NOT NULL DEFAULT '[]',
    current_fen TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'finished')),
    result TEXT,
    end_reason TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_games_owner_updated
  ON games(owner_user_id, updated_at DESC);
`);

export interface UserRow {
  id: number;
  username: string;
  email: string;
  password_hash: string;
  created_at: string;
  avatar_data?: string | null;
  equipped_title?: string;
}

export interface GameRow {
  id: string;
  owner_user_id: number;
  white_name: string;
  black_name: string;
  initial_fen: string;
  moves_json: string;
  current_fen: string;
  status: "active" | "finished";
  result: string | null;
  end_reason: string | null;
  created_at: string;
  updated_at: string;
}

// Tablas adicionales para partidas en red local, chat, resultados y ranking.
db.exec(`
  CREATE TABLE IF NOT EXISTS lan_games (
    id TEXT PRIMARY KEY,
    room_code TEXT NOT NULL UNIQUE,
    white_user_id INTEGER NOT NULL,
    black_user_id INTEGER,
    white_name TEXT NOT NULL,
    black_name TEXT,
    moves_json TEXT NOT NULL DEFAULT '[]',
    fen TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'waiting' CHECK(status IN ('waiting','active','finished')),
    result TEXT,
    reason TEXT,
    initial_seconds INTEGER NOT NULL DEFAULT 600,
    increment_seconds INTEGER NOT NULL DEFAULT 0,
    white_ms INTEGER NOT NULL DEFAULT 600000,
    black_ms INTEGER NOT NULL DEFAULT 600000,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (white_user_id) REFERENCES users(id),
    FOREIGN KEY (black_user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS lan_chat (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    username TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (game_id) REFERENCES lan_games(id) ON DELETE CASCADE
  );
  CREATE TABLE IF NOT EXISTS lan_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id TEXT NOT NULL UNIQUE,
    white_user_id INTEGER NOT NULL,
    black_user_id INTEGER NOT NULL,
    result TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (game_id) REFERENCES lan_games(id),
    FOREIGN KEY (white_user_id) REFERENCES users(id),
    FOREIGN KEY (black_user_id) REFERENCES users(id)
  );
  CREATE INDEX IF NOT EXISTS idx_lan_games_white ON lan_games(white_user_id, updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_lan_games_black ON lan_games(black_user_id, updated_at DESC);
  CREATE INDEX IF NOT EXISTS idx_lan_chat_game ON lan_chat(game_id, id);
`);

const userColumns = db.prepare("PRAGMA table_info(users)").all() as Array<{name:string}>;
if (!userColumns.some((column) => column.name === "elo")) {
  db.exec("ALTER TABLE users ADD COLUMN elo INTEGER NOT NULL DEFAULT 1200");
}

// Perfil, avatar y título equipado (migración compatible con cuentas existentes).
const profileColumns = db.prepare("PRAGMA table_info(users)").all() as Array<{name:string}>;
if (!profileColumns.some((column) => column.name === "avatar_data")) db.exec("ALTER TABLE users ADD COLUMN avatar_data TEXT");
if (!profileColumns.some((column) => column.name === "equipped_title")) db.exec("ALTER TABLE users ADD COLUMN equipped_title TEXT NOT NULL DEFAULT 'Novato'");
