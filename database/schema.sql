-- Esquema SQLite de Ajedrez Studio.
-- La aplicación crea estas tablas automáticamente al iniciar el servidor.

PRAGMA foreign_keys = ON;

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
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'finished')),
  result TEXT,
  end_reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_games_owner_updated
  ON games(owner_user_id, updated_at DESC);

-- Multijugador LAN (migración incremental)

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
