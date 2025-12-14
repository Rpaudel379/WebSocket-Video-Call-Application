import type WebSocket from "ws";

export type Role = "host" | "attendant";
export type TokenPayload = {
  sessionId: string;
  role: Role;
};

export type MessageEvent = {
  sessionId: string;
  data: WebSocket.RawData;
};
