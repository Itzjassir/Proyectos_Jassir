import test from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { getOutcome, playUciMove, replayMoves } from "./chess.service.js";

test("la posición inicial tiene 20 movimientos legales", () => {
  const chess = new Chess();
  assert.equal(chess.moves().length, 20);
});

test("reproduce movimientos válidos y conserva el FEN resultante", () => {
  const chess = replayMoves(["e2e4", "e7e5", "g1f3"]);
  assert.equal(chess.turn(), "b");
  assert.equal(chess.history().length, 3);
});

test("rechaza un movimiento ilegal", () => {
  const chess = new Chess();
  assert.throws(() => playUciMove(chess, "e2e5"), /Movimiento ilegal/);
});

test("detecta jaque mate y el resultado correcto", () => {
  const chess = replayMoves(["f2f3", "e7e5", "g2g4", "d8h4"]);
  assert.deepEqual(getOutcome(chess), {
    status: "finished",
    result: "0-1",
    reason: "Jaque mate",
  });
});

test("permite un enroque legal", () => {
  const chess = replayMoves([
    "e2e4", "e7e5", "g1f3", "b8c6", "f1e2", "g8f6", "e1g1",
  ]);
  assert.equal(chess.get("g1")?.type, "k");
  assert.equal(chess.get("f1")?.type, "r");
});


test("admite captura al paso", () => {
  const chess = replayMoves(["e2e4", "a7a6", "e4e5", "d7d5", "e5d6"]);
  assert.equal(chess.get("d6")?.type, "p");
  assert.equal(chess.get("d5"), null);
});

test("admite promoción a dama", () => {
  const chess = replayMoves(["a7a8q"], "7k/P7/8/8/8/8/8/7K w - - 0 1");
  assert.equal(chess.get("a8")?.type, "q");
});

test("detecta triple repetición", () => {
  const chess = replayMoves([
    "g1f3", "g8f6", "f3g1", "f6g8",
    "g1f3", "g8f6", "f3g1", "f6g8",
  ]);
  assert.equal(getOutcome(chess).reason, "Triple repetición");
});
