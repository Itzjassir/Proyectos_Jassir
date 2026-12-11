import { Chess, type Square } from "chess.js";
import { HttpError } from "../utils/http-error.js";

export const STARTING_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export type GameOutcome = {
  status: "active" | "finished";
  result: "1-0" | "0-1" | "1/2-1/2" | null;
  reason: string | null;
};

export type UciMove = {
  from: Square;
  to: Square;
  promotion?: "q" | "r" | "b" | "n";
};

export function parseUciMove(uci: string): UciMove {
  if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) {
    throw new HttpError(400, "El formato del movimiento no es válido.");
  }
  return {
    from: uci.slice(0, 2) as Square,
    to: uci.slice(2, 4) as Square,
    ...(uci[4] ? { promotion: uci[4] as "q" | "r" | "b" | "n" } : {}),
  };
}

export function replayMoves(moves: string[], initialFen = STARTING_FEN): Chess {
  const chess = new Chess(initialFen);
  for (const uci of moves) {
    const move = parseUciMove(uci);
    try {
      chess.move(move);
    } catch {
      throw new HttpError(409, "El historial contiene un movimiento ilegal. La partida no se puede reconstruir.");
    }
  }
  return chess;
}

export function playUciMove(chess: Chess, uci: string): string {
  const move = parseUciMove(uci);
  if (chess.isGameOver()) {
    throw new HttpError(409, "La partida ya terminó.");
  }
  try {
    const played = chess.move(move);
    return `${played.from}${played.to}${played.promotion ?? ""}`;
  } catch {
    throw new HttpError(400, "Movimiento ilegal. Revisa el turno y las reglas del ajedrez.");
  }
}

export function getOutcome(chess: Chess): GameOutcome {
  if (chess.isCheckmate()) {
    return {
      status: "finished",
      result: chess.turn() === "w" ? "0-1" : "1-0",
      reason: "Jaque mate",
    };
  }
  if (chess.isStalemate()) {
    return { status: "finished", result: "1/2-1/2", reason: "Rey ahogado" };
  }
  if (chess.isInsufficientMaterial()) {
    return { status: "finished", result: "1/2-1/2", reason: "Material insuficiente" };
  }
  if (chess.isThreefoldRepetition()) {
    return { status: "finished", result: "1/2-1/2", reason: "Triple repetición" };
  }
  if (chess.isDraw()) {
    return { status: "finished", result: "1/2-1/2", reason: "Tablas" };
  }
  return { status: "active", result: null, reason: null };
}
