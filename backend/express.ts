import express from "express";
import { roomCode, rooms, session } from "./session";
import {
  generateRoomCode,
  generateToken,
  getStringQuery,
  getUniqueId,
} from "./utils";
import type { Role, TokenPayload } from "./types";

export const app = express();

// cors
app.use((_, res, next) => {
  // place your frontend url or use cors for easy implementation
  res.setHeader("Access-Control-Allow-Origin", "*");
  next();
});

app.use(express.json());
app.get("/", (_, res) => {
  res.send("Hello from Express + WebSocket server!");
});

app.get("/host", (_, res) => {
  try {
    const sessionId = getUniqueId();
    const role: Role = "host";

    const tokenPayload: TokenPayload = { sessionId, role };
    const token = generateToken(tokenPayload);
    rooms.set(sessionId, {
      totalUsers: 0,
      attendants: [],
    });

    const code = generateRoomCode();
    roomCode.set(code, sessionId);

    res.status(200).json({ token, code });
  } catch (error) {
    res.status(500).json("failed to create a room!");
  }
});

app.get("/join", (req, res) => {
  try {
    const code = getStringQuery(req, "code");

    if (!code) {
      return res.status(404).json("room code not given");
    }

    if (!roomCode.has(code) || !roomCode.get(code)) {
      return res.status(400).json("invalid room code");
    }

    const sessionId = roomCode.get(code)!!;
    const role: Role = "attendant";

    const tokenPayload: TokenPayload = { sessionId, role };

    const token = generateToken(tokenPayload);

    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json("failed to join a room!");
  }
});
