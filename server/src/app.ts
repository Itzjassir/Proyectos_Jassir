import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { env } from "./config/env.js";
import { authRouter } from "./routes/auth.routes.js";
import { gamesRouter } from "./routes/games.routes.js";
import { competitiveRouter } from "./routes/competitive.routes.js";
import { profileRouter } from "./routes/profile.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware.js";

export const app = express();

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: (origin, callback) => {
  if (!origin || origin === env.clientUrl || /^http:\/\/(localhost|127\.0\.0\.1|\[::1\]|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}):5173$/.test(origin)) return callback(null, true);
  callback(new Error("Origen no permitido"));
} }));
app.use(express.json({ limit: "1mb" }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo." },
});

app.get("/api/health", (_req, res) => res.json({ status: "ok", service: "ajedrez-studio-api" }));
app.use("/api/auth", authLimiter, authRouter);
app.use("/api/games", gamesRouter);
app.use("/api/competitive", competitiveRouter);
app.use("/api/profile", profileRouter);
app.use(notFoundHandler);
app.use(errorHandler);
