import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/http-error.js";
import { env } from "../config/env.js";

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ message: "Ruta no encontrada." });
};

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      message: "Los datos enviados no son válidos.",
      details: error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message })),
    });
  }

  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  if (env.nodeEnv !== "production") {
    console.error(error);
  }
  return res.status(500).json({ message: "Ocurrió un error interno. Intenta nuevamente." });
};
