import type { Move } from "./state";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export type Player = {
  id: string;
  name: string;
};

export type Room = {
  roomId: string;
  status: string;
  players: Player[];
  scores: Record<string, number>;
  moves: Record<string, Exclude<Move, "">>;
  round: number;
  lastResult?: {
    winnerId: string | null;
    moves: Record<string, Exclude<Move, "">>;
  };
};

type RoomAccess = {
  roomId: string;
  playerId: string;
  status: string;
};

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json" },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al comunicarse con el servidor");
  }

  return data as T;
}

export function createRoom(name: string) {
  return request<RoomAccess>("/rooms", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function joinRoom(roomId: string, name: string) {
  return request<RoomAccess>(`/rooms/${roomId}/join`, {
    method: "POST",
    body: JSON.stringify({ name }),
  });
}

export function getRoom(roomId: string) {
  return request<Room>(`/rooms/${roomId}`);
}

export function sendMove(
  roomId: string,
  playerId: string,
  move: Exclude<Move, "">
) {
  return request(`/rooms/${roomId}/moves`, {
    method: "POST",
    body: JSON.stringify({ playerId, move }),
  });
}

export function nextRound(roomId: string, playerId: string) {
  return request(`/rooms/${roomId}/next-round`, {
    method: "POST",
    body: JSON.stringify({ playerId }),
  });
}