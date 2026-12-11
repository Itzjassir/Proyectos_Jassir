export type AuthUser = {
  id: number;
  username: string;
  email: string;
  avatar?: string | null;
  equippedTitle?: string;
};

export type AuthResponse = {
  user: AuthUser;
  token: string;
};

export type ChessTurn = "w" | "b";
export type GameStatus = "active" | "finished";

export type Game = {
  id: string;
  whiteName: string;
  blackName: string;
  fen: string;
  turn: ChessTurn;
  status: GameStatus;
  result: "1-0" | "0-1" | "1/2-1/2" | null;
  endReason: string | null;
  moves: string[];
  sanMoves: string[];
  createdAt: string;
  updatedAt: string;
};

export type ApiError = {
  message?: string;
};
