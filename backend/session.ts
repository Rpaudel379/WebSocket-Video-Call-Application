import type { WriteStream } from "fs";
import type WebSocket from "ws";

// this can be replace with in memory database such as redis
export const session = new Map<string, WriteStream>();

export type Attendants = {
  id: string;
  socket: WebSocket;
  initialSegment: any;
};

type RoomProps = {
  totalUsers: number;
  attendants: Attendants[];
  // add as required
};

export const rooms = new Map<string, RoomProps>();
export const roomCode = new Map<string, string>();
