import { randomUUID } from "node:crypto";
import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.middleware.js";
import { db, type GameRow } from "../db/database.js";
import { getOutcome, playUciMove, replayMoves, STARTING_FEN } from "../services/chess.service.js";
import { HttpError } from "../utils/http-error.js";

export const gamesRouter = Router();
gamesRouter.use(requireAuth);

const createGameSchema = z.object({
  whiteName: z.string().trim().min(2).max(30),
  blackName: z.string().trim().min(2).max(30),
});
const moveSchema = z.object({ uci: z.string().regex(/^[a-h][1-8][a-h][1-8][qrbn]?$/) });

function findOwnedGame(gameId: string, userId: number): GameRow {
  const row = db.prepare("SELECT * FROM games WHERE id = ? AND owner_user_id = ?")
    .get(gameId, userId) as GameRow | undefined;
  if (!row) throw new HttpError(404, "No se encontró la partida.");
  return row;
}

function readMoves(row: GameRow): string[] {
  try {
    const moves = JSON.parse(row.moves_json) as unknown;
    if (!Array.isArray(moves) || !moves.every((move) => typeof move === "string")) {
      throw new Error("Invalid moves array");
    }
    return moves;
  } catch {
    throw new HttpError(500, "No se pudo leer el historial de la partida.");
  }
}

function serializeGame(row: GameRow) {
  const moves = readMoves(row);
  const chess = replayMoves(moves, row.initial_fen);
  const outcome = getOutcome(chess);
  return {
    id: row.id,
    whiteName: row.white_name,
    blackName: row.black_name,
    fen: chess.fen(),
    turn: chess.turn(),
    status: row.status,
    result: row.result ?? outcome.result,
    endReason: row.end_reason ?? outcome.reason,
    moves,
    sanMoves: chess.history(),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function savePosition(row: GameRow, moves: string[], chessFen: string, status: "active" | "finished", result: string | null, reason: string | null) {
  db.prepare(`
    UPDATE games
    SET moves_json = ?, current_fen = ?, status = ?, result = ?, end_reason = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND owner_user_id = ?
  `).run(JSON.stringify(moves), chessFen, status, result, reason, row.id, row.owner_user_id);
  return findOwnedGame(row.id, row.owner_user_id);
}

gamesRouter.get("/", (req, res) => {
  const rows = db.prepare(
    "SELECT * FROM games WHERE owner_user_id = ? ORDER BY updated_at DESC LIMIT 100",
  ).all(req.user!.id) as GameRow[];
  return res.json({ games: rows.map(serializeGame) });
});

gamesRouter.post("/", (req, res) => {
  const input = createGameSchema.parse(req.body);
  const id = randomUUID();
  db.prepare(`
    INSERT INTO games (id, owner_user_id, white_name, black_name, initial_fen, moves_json, current_fen)
    VALUES (?, ?, ?, ?, ?, '[]', ?)
  `).run(id, req.user!.id, input.whiteName, input.blackName, STARTING_FEN, STARTING_FEN);
  const row = findOwnedGame(id, req.user!.id);
  return res.status(201).json({ game: serializeGame(row) });
});

gamesRouter.get("/:id", (req, res) => {
  const row = findOwnedGame(req.params.id, req.user!.id);
  return res.json({ game: serializeGame(row) });
});

gamesRouter.post("/:id/moves", (req, res) => {
  const row = findOwnedGame(req.params.id, req.user!.id);
  if (row.status === "finished") throw new HttpError(409, "La partida ya terminó.");
  const input = moveSchema.parse(req.body);
  const moves = readMoves(row);
  const chess = replayMoves(moves, row.initial_fen);
  const playedUci = playUciMove(chess, input.uci);
  const nextMoves = [...moves, playedUci];
  const outcome = getOutcome(chess);
  const updated = savePosition(row, nextMoves, chess.fen(), outcome.status, outcome.result, outcome.reason);
  return res.json({ game: serializeGame(updated) });
});

gamesRouter.post("/:id/undo", (req, res) => {
  const row = findOwnedGame(req.params.id, req.user!.id);
  if (row.status === "finished") throw new HttpError(409, "No se puede deshacer una partida finalizada.");
  const moves = readMoves(row);
  if (moves.length === 0) throw new HttpError(400, "Todavía no hay movimientos para deshacer.");
  moves.pop();
  const chess = replayMoves(moves, row.initial_fen);
  const outcome = getOutcome(chess);
  const updated = savePosition(row, moves, chess.fen(), outcome.status, outcome.result, outcome.reason);
  return res.json({ game: serializeGame(updated) });
});

gamesRouter.post("/:id/resign", (req, res) => {
  const row = findOwnedGame(req.params.id, req.user!.id);
  if (row.status === "finished") throw new HttpError(409, "La partida ya terminó.");
  const moves = readMoves(row);
  const chess = replayMoves(moves, row.initial_fen);
  const winnerResult = chess.turn() === "w" ? "0-1" : "1-0";
  const updated = savePosition(row, moves, chess.fen(), "finished", winnerResult, `${chess.turn() === "w" ? row.white_name : row.black_name} se rindió`);
  return res.json({ game: serializeGame(updated) });
});

gamesRouter.delete("/:id", (req, res) => {
  const row = findOwnedGame(req.params.id, req.user!.id);
  db.prepare("DELETE FROM games WHERE id = ? AND owner_user_id = ?").run(row.id, req.user!.id);
  return res.status(204).send();
});
