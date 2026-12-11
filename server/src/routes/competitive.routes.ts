import { Router } from "express";
import { db } from "../db/database.js";
import { requireAuth } from "../middleware/auth.middleware.js";
export const competitiveRouter = Router();
competitiveRouter.use(requireAuth);
competitiveRouter.get("/ranking", (_req,res) => {
  const players = db.prepare(`SELECT id, username, COALESCE(elo,1200) AS elo,
    (SELECT COUNT(*) FROM lan_results r WHERE r.white_user_id=u.id OR r.black_user_id=u.id) AS games
    FROM users u ORDER BY elo DESC, username ASC LIMIT 50`).all();
  res.json({players});
});
competitiveRouter.get("/history", (req,res) => {
  const games = db.prepare(`SELECT g.id,g.room_code AS code,g.white_name AS whiteName,g.black_name AS blackName,
    g.result,g.reason,g.status,g.moves_json AS moves,g.created_at AS createdAt,g.updated_at AS updatedAt
    FROM lan_games g WHERE g.white_user_id=? OR g.black_user_id=? ORDER BY g.updated_at DESC LIMIT 100`).all(req.user!.id,req.user!.id);
  res.json({games:games.map((game:any)=>({...game,moves:JSON.parse(game.moves)}))});
});
