import type { ApiError, AuthResponse, AuthUser, Game } from "../types";

const TOKEN_KEY = "ajedrez_studio_token";
let authToken: string | null = localStorage.getItem(TOKEN_KEY);

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (authToken) headers.set("Authorization", `Bearer ${authToken}`);

  let response: Response;
  try {
    response = await fetch(`/api${path}`, { ...options, headers });
  } catch {
    throw new Error("No fue posible conectar con el servidor. Comprueba que la API esté encendida.");
  }

  if (response.status === 204) return undefined as T;
  const payload = (await response.json().catch(() => ({}))) as ApiError & T;
  if (!response.ok) {
    throw new Error(payload.message || `Error HTTP ${response.status}`);
  }
  return payload;
}

export const api = {
  register: (data: { username: string; email: string; password: string }) =>
    request<AuthResponse>("/auth/register", { method: "POST", body: JSON.stringify(data) }),

  login: (data: { identifier: string; password: string }) =>
    request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(data) }),

  me: async () => (await request<{ user: AuthUser }>("/auth/me")).user,

  getProfile: async () => (await request<{ profile: any }>("/profile")).profile,
  updateProfile: async (data: { username?: string; avatar?: string | null; equippedTitle?: string }) => (await request<{ profile: any }>("/profile", { method: "PATCH", body: JSON.stringify(data) })).profile,

  listGames: async () => (await request<{ games: Game[] }>("/games")).games,

  createGame: async (data: { whiteName: string; blackName: string }) =>
    (await request<{ game: Game }>("/games", { method: "POST", body: JSON.stringify(data) })).game,

  playMove: async (gameId: string, uci: string) =>
    (await request<{ game: Game }>(`/games/${gameId}/moves`, {
      method: "POST",
      body: JSON.stringify({ uci }),
    })).game,

  undoMove: async (gameId: string) =>
    (await request<{ game: Game }>(`/games/${gameId}/undo`, { method: "POST" })).game,

  resign: async (gameId: string) =>
    (await request<{ game: Game }>(`/games/${gameId}/resign`, { method: "POST" })).game,

  deleteGame: (gameId: string) =>
    request<void>(`/games/${gameId}`, { method: "DELETE" }),
};
