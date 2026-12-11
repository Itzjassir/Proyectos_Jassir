import { useEffect, useState, type FormEvent } from "react";
import { io, type Socket } from "socket.io-client";
import type { Square } from "chess.js";
import ChessBoard from "./ChessBoard";
import type { AuthUser } from "../types";

type State = {
  id: string;
  code: string;
  fen: string;
  moves: string[];
  lastMove: string | null;
  turn: "w" | "b";
  status: "waiting" | "active" | "finished";
  white: { id: number; username: string };
  black: { id: number; username: string } | null;
  whiteMs: number;
  blackMs: number;
  initialSeconds: number;
  incrementSeconds: number;
  check: boolean;
  result: string | null;
};

type ChatLine = { username: string; message: string; createdAt: string };
const token = () => localStorage.getItem("ajedrez_studio_token") || "";
const format = (ms: number) =>
  `${Math.floor(Math.max(0, ms) / 60000)}:${String(Math.floor((Math.max(0, ms) % 60000) / 1000)).padStart(2, "0")}`;

export default function LanMultiplayer({ user, onBack }: { user: AuthUser; onBack: () => void }) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [room, setRoom] = useState<State | null>(null);
  const [code, setCode] = useState("");
  const [chat, setChat] = useState<ChatLine[]>([]);
  const [message, setMessage] = useState("");
  const [seconds, setSeconds] = useState(600);
  const [increment, setIncrement] = useState(0);
  const [notice, setNotice] = useState("");
  const [ranking, setRanking] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const s = io(`http://${window.location.hostname}:3000`, { auth: { token: token() } });
    setSocket(s);
    s.on("connect_error", (e) => setNotice(`No se pudo conectar con el servidor LAN: ${e.message}`));
    s.on("room:state", (state: State) => setRoom(state));
    s.on("room:clock", (clock: { whiteMs: number; blackMs: number }) =>
      setRoom((prev) => (prev ? { ...prev, ...clock } : prev))
    );
    s.on("chat:message", (line: ChatLine) => setChat((prev) => [...prev, line]));
    s.on("room:ended", ({ result, reason }) => setNotice(`Partida finalizada: ${result} (${reason}).`));
    return () => {
      s.disconnect();
    };
  }, []);

  useEffect(() => {
    const t = token();
    const base = `http://${window.location.hostname}:3000/api/competitive`;
    Promise.all([
      fetch(`${base}/ranking`, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()),
      fetch(`${base}/history`, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()),
    ])
      .then(([r, h]) => {
        setRanking(r.players || []);
        setHistory(h.games || []);
      })
      .catch(() => {});
  }, [room?.status]);

  function emit(event: string, payload: any) {
    return new Promise<any>((resolve) => socket?.emit(event, payload, (result: any) => resolve(result)));
  }

  async function create() {
    const r = await emit("room:create", { seconds, increment });
    if (r?.ok) {
      setRoom(r.state);
      setCode(r.state.code);
      setChat([]);
      setNotice("Comparte el código con la persona que está conectada a tu misma red Wi-Fi.");
    } else setNotice(r?.message || "No se pudo crear la sala.");
  }

  async function join() {
    const r = await emit("room:join", { code });
    if (r?.ok) {
      setRoom(r.state);
      setChat([]);
      setNotice("Te has unido. ¡Que comience la partida!");
    } else setNotice(r?.message || "No se pudo entrar.");
  }

  async function move(from: Square, to: Square, promotion?: "q" | "r" | "b" | "n") {
    if (!room || room.status !== "active") return;
    const r = await emit("game:move", { code: room.code, from, to, promotion });
    if (!r?.ok) setNotice(r?.message || "Movimiento rechazado.");
  }

  function sendChat(e: FormEvent) {
    e.preventDefault();
    if (!message.trim() || !room) return;
    socket?.emit("chat:send", { code: room.code, message }, (r: any) => {
      if (!r?.ok) setNotice(r?.message || "No se pudo enviar el mensaje.");
    });
    setMessage("");
  }

  const myColor = room ? (room.white.id === user.id ? "w" : room.black?.id === user.id ? "b" : null) : null;

  return (
    <section className="lan-page">
      <div className="lan-heading">
        <button className="button secondary lan-back" type="button" onClick={onBack}>
          ← Regresar
        </button>
        <span className="eyebrow">MULTIJUGADOR EN RED LOCAL</span>
        <h1>Juega en tu misma red.</h1>
        <p>Dos dispositivos conectados al mismo Wi-Fi pueden compartir una partida.</p>
      </div>

      {notice && (
        <p className="inline-error" role="status">
          {notice}
        </p>
      )}

      {!room ? (
        <div className="lan-grid">
          <article className="new-game-card">
            <span className="eyebrow">CREAR SALA</span>
            <h2>Invita a un rival</h2>
            <label>
              Tiempo por jugador
              <select value={seconds} onChange={(e) => setSeconds(Number(e.target.value))}>
                <option value={180}>3 minutos</option>
                <option value={300}>5 minutos</option>
                <option value={600}>10 minutos</option>
                <option value={900}>15 minutos</option>
                <option value={1800}>30 minutos</option>
              </select>
            </label>
            <label>
              Incremento por movimiento
              <select value={increment} onChange={(e) => setIncrement(Number(e.target.value))}>
                <option value={0}>Sin incremento</option>
                <option value={3}>+3 segundos</option>
                <option value={5}>+5 segundos</option>
                <option value={10}>+10 segundos</option>
              </select>
            </label>
            <button className="button primary full" onClick={create}>
              Crear partida local
            </button>
          </article>

          <article className="new-game-card">
            <span className="eyebrow">UNIRSE A UNA SALA</span>
            <h2>¿Tienes un código?</h2>
            <label>
              Código de invitación
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="Ej. 482193"
                maxLength={6}
              />
            </label>
            <button className="button primary full" disabled={code.length !== 6} onClick={join}>
              Unirme a la partida
            </button>
          </article>
        </div>
      ) : (
        <div className="lan-game-layout">
          <article className="lan-board-card">
            <div className="lan-players">
              <span>♔ {room.white.username} · Blancas</span>
              <span>♚ {room.black?.username || "Esperando rival"} · Negras</span>
            </div>

            <div className="lan-clocks">
              <strong className={room.turn === "w" ? "clock-active" : ""}>{format(room.whiteMs)}</strong>
              <strong className={room.turn === "b" ? "clock-active" : ""}>{format(room.blackMs)}</strong>
            </div>

            <div className="board-card lan-shared-board">
              <ChessBoard
                fen={room.fen}
                moveCount={room.moves.length}
                lastMove={room.lastMove}
                disabled={room.status !== "active" || room.turn !== myColor}
                onMove={move}
              />
            </div>

            <div className="lan-status">
              {room.status === "waiting"
                ? "Esperando que se una el rival…"
                : room.status === "finished"
                  ? `Partida finalizada: ${room.result || ""}`
                  : room.check
                    ? "¡Jaque!"
                    : room.turn === myColor
                      ? "Tu turno"
                      : "Turno del rival"}
            </div>

            <div className="lan-actions">
              <button
                className="button secondary"
                onClick={() => {
                  navigator.clipboard?.writeText(room.code);
                  setNotice("Código copiado.");
                }}
              >
                Copiar código {room.code}
              </button>
              <button className="button secondary" onClick={() => socket?.emit("game:resign", { code: room.code })}>
                Rendirse
              </button>
              <button
                className="button secondary"
                onClick={() => {
                  setRoom(null);
                  setChat([]);
                }}
              >
                Salir de sala
              </button>
            </div>
          </article>

          <aside className="lan-side">
            <article className="games-card">
              <h2>Chat de partida</h2>
              <div className="lan-chat-log">
                {chat.map((line, i) => (
                  <p key={i}>
                    <b>{line.username}:</b> {line.message}
                  </p>
                ))}
              </div>
              <form onSubmit={sendChat} className="lan-chat-form">
                <input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={300}
                  placeholder="Escribe un mensaje…"
                />
                <button className="button primary">Enviar</button>
              </form>
            </article>

            <article className="games-card">
              <h2>Movimientos</h2>
              <div className="lan-moves lan-moves-ordered">
                {room.moves.length === 0 ? (
                  <p className="empty-state">Aún no hay movimientos registrados.</p>
                ) : (
                  Array.from({ length: Math.ceil(room.moves.length / 2) }, (_, i) => (
                    <div className="move-row" key={i}>
                      <span className="move-number">{i + 1}.</span>
                      <span className="move-white">{room.moves[i * 2]}</span>
                      <span className="move-black">{room.moves[i * 2 + 1] || "·"}</span>
                    </div>
                  ))
                )}
              </div>
            </article>

            <article className="games-card">
              <h2>Detalles de sala</h2>
              <p className="lan-rank">
                <b>Código sala</b>
                <span className="mono">{room.code}</span>
              </p>
              <p className="lan-rank">
                <b>Estado</b>
                <span>
                  {room.status === "waiting"
                    ? "Esperando rival"
                    : room.status === "active"
                      ? "En curso"
                      : "Finalizada"}
                </span>
              </p>
              <p className="lan-rank">
                <b>Jugadas</b>
                <span>{room.moves.length} movimientos</span>
              </p>
            </article>
          </aside>
        </div>
      )}

      <div className="lan-grid lan-lower">
        <article className="games-card">
          <h2>Ranking ELO</h2>
          {ranking.slice(0, 10).map((p, i) => (
            <p className="lan-rank" key={p.id}>
              <b>
                #{i + 1} {p.username}
              </b>
              <span>
                {p.elo} ELO · {p.games} partidas
              </span>
            </p>
          ))}
        </article>
        <article className="games-card">
          <h2>Historial multijugador</h2>
          {history.length ? (
            history.slice(0, 8).map((g) => (
              <p className="lan-rank" key={g.id}>
                <b>
                  {g.whiteName} vs. {g.blackName || "—"}
                </b>
                <span>
                  {g.result || g.status} · {g.moves.length} movimientos
                </span>
              </p>
            ))
          ) : (
            <p className="empty-state">Tus enfrentamientos aparecerán aquí.</p>
          )}
        </article>
      </div>

      <p className="lan-help">
        Para conectar otro equipo: ambos deben estar en el mismo Wi-Fi. En el segundo equipo abre la dirección LAN que
        muestra la terminal del servidor y permite Node.js en el Firewall de Windows para redes privadas.
      </p>
    </section>
  );
}