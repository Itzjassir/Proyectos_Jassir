import { Router } from "express";
import { z } from "zod";
import { db } from "../db/database.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { HttpError } from "../utils/http-error.js";

export const profileRouter = Router();
profileRouter.use(requireAuth);
const titles = [
  { id:"primer-victoria", name:"Primer Victoria", description:"Gana 10 partidas", frame:"frame-bronze", kind:"wins", target:10 },
  { id:"habitual", name:"Habitual", description:"Juega 25 partidas", frame:"frame-silver", kind:"games", target:25 },
  { id:"estratega", name:"Estratega", description:"Juega 100 partidas", frame:"frame-emerald", kind:"games", target:100 },
  { id:"gran-maestro", name:"Gran Maestro", description:"Gana 1.000 partidas", frame:"frame-legendary", kind:"wins", target:1000 },
  { id:"leyenda", name:"Leyenda", description:"Alcanza 2.000 ELO", frame:"frame-mythic", kind:"elo", target:2000 },
];
function profile(userId:number) {
  const user = db.prepare("SELECT id,username,email,avatar_data AS avatar,equipped_title AS equippedTitle,COALESCE(elo,1200) AS elo FROM users WHERE id=?").get(userId) as any;
  if (!user) throw new HttpError(404,"No se encontró el perfil.");
  const stats = db.prepare(`SELECT COUNT(*) AS games,
    SUM(CASE WHEN (white_user_id=? AND result='1-0') OR (black_user_id=? AND result='0-1') THEN 1 ELSE 0 END) AS wins
    FROM lan_results WHERE white_user_id=? OR black_user_id=?`).get(userId,userId,userId,userId) as {games:number;wins:number|null};
  const progress = {games:Number(stats.games||0),wins:Number(stats.wins||0),elo:Number(user.elo)};
  const achievements = titles.map(t=>({...t,progress:Math.min(progress[t.kind as keyof typeof progress],t.target),unlocked:progress[t.kind as keyof typeof progress]>=t.target}));
  return {...user,stats:progress,titles:achievements};
}
profileRouter.get("/",(req,res)=>res.json({profile:profile(req.user!.id)}));
profileRouter.patch("/",(req,res)=>{
  const input=z.object({username:z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/).optional(),avatar:z.string().max(700000).nullable().optional(),equippedTitle:z.string().max(40).optional()}).parse(req.body);
  const current=profile(req.user!.id);
  if(input.equippedTitle && input.equippedTitle!=="Novato" && !current.titles.some((t:any)=>t.name===input.equippedTitle&&t.unlocked)) throw new HttpError(403,"Primero debes desbloquear ese título.");
  try {
    if (input.username !== undefined) db.prepare("UPDATE users SET username=? WHERE id=?").run(input.username,req.user!.id);
    if (input.avatar !== undefined) db.prepare("UPDATE users SET avatar_data=? WHERE id=?").run(input.avatar,req.user!.id);
    if (input.equippedTitle !== undefined) db.prepare("UPDATE users SET equipped_title=? WHERE id=?").run(input.equippedTitle,req.user!.id);
  } catch(error) { if(error instanceof Error&&error.message.includes("UNIQUE constraint failed")) throw new HttpError(409,"Ese nombre ya está en uso."); throw error; }
  return res.json({profile:profile(req.user!.id)});
});
