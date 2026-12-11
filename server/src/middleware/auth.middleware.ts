import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../utils/http-error.js";

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return next(new HttpError(401, "Debes iniciar sesión para continuar."));
  }

  const token = authorization.slice("Bearer ".length);
  try {
    const payload = jwt.verify(token, env.jwtSecret) as JwtPayload;
    const userId = Number(payload.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return next(new HttpError(401, "La sesión no es válida."));
    }
    req.user = { id: userId };
    return next();
  } catch {
    return next(new HttpError(401, "La sesión expiró o no es válida. Inicia sesión nuevamente."));
  }
}
