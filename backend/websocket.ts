import type { Server } from "http";
import { WebSocketServer } from "ws";
import { roomCode, rooms, session } from "./session";
import {
  broadcastVideo,
  createFinalBuffer,
  getUniqueId,
  objectNotEmpty,
  verifyToken,
} from "./utils";
import type { TokenPayload } from "./types";

export const startWebSocket = (server: Server) => {
  const wss = new WebSocketServer({ clientTracking: false, noServer: true });

  wss.on("connection", (ws) => {
    /**   development server there is no full domain name, url starts with `/?key=<key>`
     */
    const query = ws.url.split("/")[1];
    const token = new URLSearchParams(query).get("token")!;

    const payload = verifyToken<TokenPayload>(token);

    const { sessionId, role } = payload!;

    const roomSession = rooms.get(sessionId)!;
    const userId = getUniqueId();

    roomSession.attendants.push({
      id: userId,
      socket: ws,
      initialSegment: undefined,
    });
    roomSession.totalUsers += 1;
    console.log("client connected: ", userId, role);

    // send intial segment of other sockets to this socket
    roomSession.attendants.forEach((attendant, i) => {
      if (attendant.initialSegment && attendant.id !== userId) {
        const combined = createFinalBuffer({
          userId: attendant.id,
          data: attendant.initialSegment,
        });
        ws.send(combined);
      }
    });

    // reference current socket for 'onmessage' event
    const attendant = roomSession.attendants.find(
      (attendant) => attendant.id === userId
    )!;

    ws.on("message", (message, isBinary) => {
      if (isBinary) {
        // initial segment
        if (!attendant.initialSegment) {
          attendant.initialSegment = message;
        }

        // broadcast to the current session
        broadcastVideo(roomSession.attendants, message, userId);
      }
    });

    ws.on("error", console.error);

    ws.on("close", (code) => {
      console.log("client disconnected", userId);
    });
  });

  wss.on("error", console.error);

  server.on("upgrade", (req, socket, head) => {
    const query = req.url?.split("/")[1];
    const token = new URLSearchParams(query).get("token");

    if (!token) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    const payload = verifyToken<TokenPayload>(token);
    if (!objectNotEmpty(payload)) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    const { sessionId } = payload!;

    if (!rooms.has(sessionId)) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      wss.emit("connection", ws, req);
    });
  });

  return wss;
};
