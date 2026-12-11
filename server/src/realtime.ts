import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { randomInt, randomUUID } from "node:crypto";
import { Chess } from "chess.js";
import type { Server as HttpServer } from "node:http";
import { db } from "./db/database.js";
import { env } from "./config/env.js";

type User = { id: number; username: string };
type Clock = { whiteMs: number; blackMs: number; lastAt: number; running: "w" | "b" | null };
type Room = { id: string; code: string; chess: Chess; white: User; black: User | null; clock: Clock; initialSeconds: number; incrementSeconds: number; finished: boolean };
const rooms = new Map<string, Room>();
const socketsByUser = new Map<number, string>();

export function attachRealtime(httpServer: HttpServer) {
  const io = new Server(httpServer, { cors: { origin: (origin, callback) => { if (!origin || origin === env.clientUrl || /^http:\/\/(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}):5173$/.test(origin)) return callback(null, true); callback(new Error("Origen no permitido")); } }, pingInterval: 10000, pingTimeout: 20000 });
  io.use((socket, next) => {
    try {
      const token = String(socket.handshake.auth?.token || "");
      const decoded = jwt.verify(token, env.jwtSecret) as jwt.JwtPayload;
      const id = Number(decoded.sub);
      const row = db.prepare("SELECT id, username FROM users WHERE id = ?").get(id) as User | undefined;
      if (!row) return next(new Error("Sesión inválida"));
      socket.data.user = row;
      next();
    } catch { next(new Error("Debes iniciar sesión para jugar en red local")); }
  });

  

const snapshot = (room: Room) => {
  const history = room.chess.history({ verbose: true });
  const last = history[history.length - 1];

  return {
    id: room.id,
    code: room.code,
    fen: room.chess.fen(),
    moves: room.chess.history(),

    lastMove: last
      ? `${last.from}${last.to}${last.promotion ?? ""}`
      : null,

    turn: room.chess.turn(),
    status: room.finished ? "finished" : room.black ? "active" : "waiting",
    white: room.white,
    black: room.black,
    whiteMs: room.clock.whiteMs,
    blackMs: room.clock.blackMs,
    initialSeconds: room.initialSeconds,
    incrementSeconds: room.incrementSeconds,
    check: room.chess.isCheck(),
    result: room.chess.isGameOver()
      ? (room.chess.isDraw()
          ? "1/2-1/2"
          : room.chess.turn() === "w" ? "0-1" : "1-0")
      : null,
  };
};

  const save = (room: Room) => db.prepare(`UPDATE lan_games SET black_user_id=?, black_name=?, moves_json=?, fen=?, status=?, result=?, white_ms=?, black_ms=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`).run(
    room.black?.id ?? null, room.black?.username ?? null, JSON.stringify(room.chess.history()), room.chess.fen(), room.finished ? "finished" : room.black ? "active" : "waiting", room.chess.isGameOver() ? snapshot(room).result : null, Math.max(0, Math.floor(room.clock.whiteMs)), Math.max(0, Math.floor(room.clock.blackMs)), room.id);
  const emitRoom = (room: Room) => io.to(room.code).emit("room:state", snapshot(room));
  const tickClock = (room: Room) => {
    if (!room.clock.running || room.finished) return;
    const elapsed = Date.now() - room.clock.lastAt;
    if (room.clock.running === "w") room.clock.whiteMs -= elapsed; else room.clock.blackMs -= elapsed;
    room.clock.lastAt = Date.now();
    if (room.clock.whiteMs <= 0 || room.clock.blackMs <= 0) {
      room.clock.whiteMs = Math.max(0, room.clock.whiteMs); room.clock.blackMs = Math.max(0, room.clock.blackMs);
      room.finished = true; room.clock.running = null;
      const result = room.clock.whiteMs <= 0 ? "0-1" : "1-0";
      db.prepare("UPDATE lan_games SET status='finished', result=?, reason='timeout', white_ms=?, black_ms=?, updated_at=CURRENT_TIMESTAMP WHERE id=?").run(result, room.clock.whiteMs, room.clock.blackMs, room.id);
      if (room.black) recordResult(room, result);
      io.to(room.code).emit("room:ended", { result, reason: "timeout" });
    }
  };
  const recordResult = (room: Room, result: string) => {
    if (!room.black) return;
    const exists = db.prepare("SELECT id FROM lan_results WHERE game_id=?").get(room.id);
    if (exists) return;
    db.prepare("INSERT INTO lan_results(game_id,white_user_id,black_user_id,result) VALUES(?,?,?,?)").run(room.id, room.white.id, room.black.id, result);
    // ELO clásico simplificado, K=32; se actualiza una sola vez al terminar.
    const rating = (id: number) => (db.prepare("SELECT COALESCE(elo,1200) AS elo FROM users WHERE id=?").get(id) as {elo:number}).elo;
    const rw = rating(room.white.id), rb = rating(room.black.id);
    const expectedW = 1 / (1 + Math.pow(10, (rb-rw)/400));
    const scoreW = result === "1-0" ? 1 : result === "0-1" ? 0 : 0.5;
    const delta = Math.round(32 * (scoreW - expectedW));
    db.prepare("UPDATE users SET elo=COALESCE(elo,1200)+? WHERE id=?").run(delta, room.white.id);
    db.prepare("UPDATE users SET elo=COALESCE(elo,1200)-? WHERE id=?").run(delta, room.black.id);
  };

  setInterval(() => { for (const room of rooms.values()) { if (room.clock.running && !room.finished) { tickClock(room); io.to(room.code).emit("room:clock", { whiteMs: room.clock.whiteMs, blackMs: room.clock.blackMs }); } } }, 1000).unref();

  io.on("connection", (socket) => {
    const user = socket.data.user as User;
    socketsByUser.set(user.id, socket.id);
    socket.on("room:create", (options: { seconds?: number; increment?: number }, ack) => {
      const code = randomInt(100000, 1000000).toString();
      const seconds = Math.min(3600, Math.max(60, Number(options?.seconds) || 600));
      const increment = Math.min(60, Math.max(0, Number(options?.increment) || 0));
      const id = randomUUID(); const chess = new Chess();
      const room: Room = { id, code, chess, white: user, black: null, initialSeconds: seconds, incrementSeconds: increment, clock: { whiteMs: seconds*1000, blackMs: seconds*1000, lastAt: Date.now(), running: null }, finished: false };
      rooms.set(code, room);
      db.prepare("INSERT INTO lan_games(id,room_code,white_user_id,white_name,moves_json,fen,initial_seconds,increment_seconds,white_ms,black_ms) VALUES(?,?,?,?,?,?,?,?,?,?)").run(id,code,user.id,user.username,"[]",chess.fen(),seconds,increment,seconds*1000,seconds*1000);
      socket.join(code); ack?.({ ok:true, state:snapshot(room) });
    });
    socket.on("room:join", ({ code }: { code: string }, ack) => {
      const room = rooms.get(String(code || "").trim());
      if (!room) return ack?.({ ok:false, message:"No existe una sala activa con ese código en esta red." });
      if (room.black || room.white.id === user.id) return ack?.({ ok:false, message:"La sala está llena o no puedes jugar contra ti mismo." });
      room.black = user; room.clock.running = "w"; room.clock.lastAt = Date.now();
      socket.join(room.code); save(room); emitRoom(room); ack?.({ ok:true, state:snapshot(room) });
    });
    socket.on("room:rejoin", ({ code }: { code:string }, ack) => {
      const room = rooms.get(code);
      if (!room || (room.white.id !== user.id && room.black?.id !== user.id)) return ack?.({ok:false,message:"No perteneces a esta sala activa."});
      socket.join(code); ack?.({ok:true,state:snapshot(room),chat:db.prepare("SELECT username,message,created_at AS createdAt FROM lan_chat WHERE game_id=? ORDER BY id DESC LIMIT 50").all(room.id).reverse()});
    });
    socket.on("game:move", ({ code, from, to, promotion }: {code:string;from:string;to:string;promotion?:string}, ack) => {
      const room = rooms.get(code);
      if (!room || !room.black || room.finished) return ack?.({ok:false,message:"La partida no está disponible."});
      const color = room.white.id === user.id ? "w" : room.black.id === user.id ? "b" : null;
      if (!color || room.chess.turn() !== color) return ack?.({ok:false,message:"No es tu turno."});
      tickClock(room); if (room.finished) return ack?.({ok:false,message:"Se agotó el tiempo."});
      try {
        const move = room.chess.move({from,to,promotion:promotion as "q"|"r"|"b"|"n"|undefined});
        if (color === "w") room.clock.whiteMs += room.incrementSeconds*1000; else room.clock.blackMs += room.incrementSeconds*1000;
        room.clock.running = room.chess.turn(); room.clock.lastAt = Date.now();
        if (room.chess.isGameOver()) { room.finished = true; room.clock.running = null; recordResult(room, snapshot(room).result || "1/2-1/2"); }
        save(room); emitRoom(room); ack?.({ok:true,move:move.san});
      } catch { ack?.({ok:false,message:"Movimiento ilegal."}); }
    });
    socket.on("chat:send", ({code,message}:{code:string;message:string}, ack) => {
      const room = rooms.get(code); const clean = String(message || "").trim().slice(0,300);
      if (!room || (room.white.id !== user.id && room.black?.id !== user.id) || !clean) return ack?.({ok:false,message:"Mensaje no válido."});
      db.prepare("INSERT INTO lan_chat(game_id,user_id,username,message) VALUES(?,?,?,?)").run(room.id,user.id,user.username,clean);
      io.to(code).emit("chat:message", {username:user.username,message:clean,createdAt:new Date().toISOString()}); ack?.({ok:true});
    });
    socket.on("game:resign", ({code}:{code:string}) => {
      const room = rooms.get(code); if (!room || room.finished || !room.black) return;
      const result = room.white.id === user.id ? "0-1" : room.black.id === user.id ? "1-0" : null;
      if (!result) return; room.finished = true; room.clock.running = null;
      db.prepare("UPDATE lan_games SET status='finished',result=?,reason='resignation',updated_at=CURRENT_TIMESTAMP WHERE id=?").run(result,room.id);
      recordResult(room,result); io.to(code).emit("room:ended",{result,reason:"resignation"}); emitRoom(room);
    });
    socket.on("disconnect", () => { if (socketsByUser.get(user.id) === socket.id) socketsByUser.delete(user.id); });
  });
  return io;
}
