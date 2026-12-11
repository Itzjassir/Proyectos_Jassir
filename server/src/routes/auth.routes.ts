import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { db, type UserRow } from "../db/database.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

export const authRouter = Router();

const registerSchema = z.object({
  username: z.string().trim().min(3, "El usuario debe tener al menos 3 caracteres.").max(24).regex(/^[a-zA-Z0-9_]+$/, "Usa letras, números o guion bajo."),
  email: z.string().trim().email().max(120).transform((value) => value.toLowerCase()),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres.").max(72),
});

const loginSchema = z.object({
  identifier: z.string().trim().min(1).max(120),
  password: z.string().min(1).max(72),
});

function createToken(userId: number) {
  return jwt.sign({}, env.jwtSecret, { subject: String(userId), expiresIn: "7d" });
}

function publicUser(user: Pick<UserRow, "id" | "username" | "email" | "avatar_data" | "equipped_title">) {
  return { id: user.id, username: user.username, email: user.email, avatar: user.avatar_data ?? null, equippedTitle: user.equipped_title ?? "Novato" };
}

function userById(userId: number) {
  return db.prepare("SELECT id, username, email, password_hash, created_at, avatar_data, equipped_title FROM users WHERE id = ?")
    .get(userId) as UserRow | undefined;
}

authRouter.post("/register", async (req, res) => {
  const input = registerSchema.parse(req.body);
  const passwordHash = await bcrypt.hash(input.password, 12);
  try {
    const result = db.prepare(
      "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)",
    ).run(input.username, input.email, passwordHash);
    const user = userById(Number(result.lastInsertRowid));
    if (!user) throw new HttpError(500, "No se pudo crear el usuario.");
    return res.status(201).json({ user: publicUser(user), token: createToken(user.id) });
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      throw new HttpError(409, "Ese nombre de usuario o correo ya está registrado.");
    }
    throw error;
  }
});

authRouter.post("/login", async (req, res) => {
  const input = loginSchema.parse(req.body);
  const identifier = input.identifier.toLowerCase();
  const user = db.prepare(
    "SELECT id, username, email, password_hash, created_at, avatar_data, equipped_title FROM users WHERE email = ? OR username = ?",
  ).get(identifier, identifier) as UserRow | undefined;

  if (!user || !(await bcrypt.compare(input.password, user.password_hash))) {
    throw new HttpError(401, "Usuario/correo o contraseña incorrectos.");
  }
  return res.json({ user: publicUser(user), token: createToken(user.id) });
});

authRouter.get("/me", requireAuth, (req, res) => {
  const user = userById(req.user!.id);
  if (!user) throw new HttpError(401, "La cuenta ya no existe.");
  return res.json({ user: publicUser(user) });
});
