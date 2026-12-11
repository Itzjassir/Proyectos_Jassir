import { useEffect, useMemo, useState } from "react";
import { Chess, type Square } from "chess.js";
import { api } from "../api/client";
import ChessBoard from "./ChessBoard";
import type { Game } from "../types";

type Props = {
  game: Game;
  games: Game[];
  onGameUpdated: (game: Game) => void;
  onSelectGame: (game: Game) => void;
  onBack: () => void;
  onDeleted: () => void;
};

type RankingPlayer = {
  id: number;
  username: string;
  elo: number;
  games: number;
};

function formatDate(value: string) {
  return new Date(value.replace(" ", "T") + (value.endsWith("Z") ? "" : "Z")).toLocaleString("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function GamePanel({
  game,
  games,
  onGameUpdated,
  onSelectGame,
  onBack,
  onDeleted,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [ranking, setRanking] = useState<RankingPlayer[]>([]);

  const chess = useMemo(() => new Chess(game.fen), [game.fen]);
  const isFinished = game.status === "finished";
  const currentName = game.turn === "w" ? game.whiteName : game.blackName;
  const inCheck = chess.isCheck();

  useEffect(() => {
    const token = localStorage.getItem("ajedrez_studio_token") || "";
    fetch("/api/competitive/ranking", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => setRanking(data.players || []))
      .catch(() => {});
  }, [game.status]);

  async function playMove(from: Square, to: Square, promotion?: "q" | "r" | "b" | "n") {
    setBusy(true);
    setNotice("");
    try {
      const uci = `${from}${to}${promotion ?? ""}`;
      onGameUpdated(await api.playMove(game.id, uci));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "No se pudo guardar el movimiento.");
    } finally {
      setBusy(false);
    }
  }

  async function undoMove() {
    setBusy(true);
    setNotice("");
    try {
      onGameUpdated(await api.undoMove(game.id));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "No se pudo deshacer el movimiento.");
    } finally {
      setBusy(false);
    }
  }

  async function resign() {
    if (!window.confirm(`¿Confirmas que ${currentName} se rinde?`)) return;
    setBusy(true);
    setNotice("");
    try {
      onGameUpdated(await api.resign(game.id));
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "No se pudo finalizar la partida.");
    } finally {
      setBusy(false);
    }
  }

  async function deleteGame() {
    if (!window.confirm("¿Eliminar esta partida guardada? Esta acción no se puede deshacer.")) return;
    setBusy(true);
    try {
      await api.deleteGame(game.id);
      onDeleted();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "No se pudo eliminar la partida.");
      setBusy(false);
    }
  }

  const statusText = isFinished
    ? `Partida finalizada: ${game.result || game.endReason || ""}`
    : inCheck
      ? `¡Jaque! Turno de ${currentName}`
      : `Turno de ${currentName} (${game.turn === "w" ? "Blancas" : "Negras"})`;

  return (
    <section className="lan-page">
      <div className="lan-heading">
        <button className="button secondary lan-back" type="button" onClick={onBack}>
          ← Regresar
        </button>
        <span className="eyebrow">PARTIDA LOCAL EN ESTE DISPOSITIVO</span>
        <h1>Juega por turnos en tu tablero.</h1>
        <p>Dos jugadores pueden alternar jugadas con validación oficial en tiempo real.</p>
      </div>

      {notice && (
        <p className="inline-error" role="status">
          {notice}
        </p>
      )}

      <div className="lan-game-layout">
        <article className="lan-board-card">
          <div className="lan-players">
            <span>♔ {game.whiteName} · Blancas</span>
            <span>♚ {game.blackName} · Negras</span>
          </div>

          <div className="lan-clocks">
            <strong className={!isFinished && game.turn === "w" ? "clock-active" : ""}>
              {!isFinished && game.turn === "w" ? "Juega ahora" : "En espera"}
            </strong>
            <strong className={!isFinished && game.turn === "b" ? "clock-active" : ""}>
              {!isFinished && game.turn === "b" ? "Juega ahora" : "En espera"}
            </strong>
          </div>

          <div className="board-card lan-shared-board">
            <ChessBoard
              fen={game.fen}
              moveCount={game.moves.length}
              lastMove={game.moves[game.moves.length - 1]}
              disabled={busy || isFinished}
              onMove={playMove}
            />
          </div>

          <div className="lan-status">{statusText}</div>

          <div className="lan-actions">
            <button
              className="button secondary"
              type="button"
              onClick={undoMove}
              disabled={busy || isFinished || game.moves.length === 0}
            >
              ↶ Deshacer
            </button>
            <button
              className="button secondary"
              type="button"
              onClick={resign}
              disabled={busy || isFinished}
            >
              Rendirse
            </button>
            <button
              className="button secondary"
              type="button"
              onClick={deleteGame}
              disabled={busy}
            >
              Eliminar partida
            </button>
            <button className="button secondary" type="button" onClick={onBack}>
              Salir de partida
            </button>
          </div>
        </article>

        <aside className="lan-side">
          <article className="games-card">
            <h2>Movimientos</h2>
            <div className="lan-moves lan-moves-ordered">
              {game.sanMoves.length === 0 ? (
                <p className="empty-state">Aún no hay movimientos registrados.</p>
              ) : (
                Array.from({ length: Math.ceil(game.sanMoves.length / 2) }, (_, i) => (
                  <div className="move-row" key={i}>
                    <span className="move-number">{i + 1}.</span>
                    <span className="move-white">{game.sanMoves[i * 2]}</span>
                    <span className="move-black">{game.sanMoves[i * 2 + 1] || "·"}</span>
                  </div>
                ))
              )}
            </div>
          </article>

          <article className="games-card">
            <h2>Detalles de sala</h2>
            <p className="lan-rank">
              <b>Estado</b>
              <span>{isFinished ? "Finalizada" : "En curso"}</span>
            </p>
            <p className="lan-rank">
              <b>Jugadas</b>
              <span>{game.moves.length} movimientos</span>
            </p>
            <p className="lan-rank">
              <b>Creada</b>
              <span>{formatDate(game.createdAt)}</span>
            </p>
            <p className="lan-rank">
              <b>Código sala</b>
              <span className="mono">{game.id.slice(0, 6).toUpperCase()}</span>
            </p>
          </article>
        </aside>
      </div>

      <div className="lan-grid lan-lower">
        <article className="games-card">
          <h2>Ranking ELO</h2>
          {ranking.length ? (
            ranking.slice(0, 10).map((p, i) => (
              <p className="lan-rank" key={p.id}>
                <b>
                  #{i + 1} {p.username}
                </b>
                <span>
                  {p.elo} ELO · {p.games} partidas
                </span>
              </p>
            ))
          ) : (
            <p className="empty-state">Sin jugadores clasificados aún.</p>
          )}
        </article>

        <article className="games-card">
          <h2>Historial local</h2>
          {games.length ? (
            games.slice(0, 8).map((g) => (
              <p
                className="lan-rank"
                key={g.id}
                onClick={() => onSelectGame(g)}
                style={{ cursor: "pointer" }}
                title="Abrir esta partida"
              >
                <b>
                  {g.whiteName} vs. {g.blackName || "—"}
                </b>
                <span>
                  {g.result || g.status} · {g.sanMoves.length} movimientos
                </span>
              </p>
            ))
          ) : (
            <p className="empty-state">Tus enfrentamientos aparecerán aquí.</p>
          )}
        </article>
      </div>
    </section>
  );
}