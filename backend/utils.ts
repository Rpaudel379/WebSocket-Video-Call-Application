import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import type { Request } from "express";
import type WebSocket from "ws";
import type { Attendants } from "./session";

export const getUniqueId = () => {
  return crypto.randomBytes(16).toString("hex");
};

const secret = process.env.jwtsecret ?? "";

type Payload = {
  sessionId: string;
  role: "host" | "attendant";
};

export const generateToken = (payload: Payload): string => {
  return jwt.sign(payload, secret, { expiresIn: "1h" });
};

export const verifyToken = <T>(token: string): T | null => {
  try {
    const decoded = jwt.verify(token, secret) as T;
    return decoded;
  } catch (error) {
    return null;
  }
};

export const generateRoomCode = (length: number = 8) => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    code += characters[randomIndex];
  }

  return code;
};

export const getStringQuery = (
  req: Request,
  field: string
): string | undefined => {
  const search = req.query[field];
  if (typeof search === "string") {
    return search;
  }
  return undefined;
};

export const objectNotEmpty = (obj: object | null) => {
  if (obj == null || obj == undefined) return false;
  return Object.keys(obj).length > 0;
};

export const broadcastVideo = (
  attendants: Attendants[],
  data: any,
  userId: string
) => {
  attendants.forEach((user) => {
    if (user.id != userId) {
      const combined = createFinalBuffer({ userId, data });
      user.socket.send(combined);
    }
  });
};

export const createFinalBuffer = ({
  userId,
  data,
}: {
  userId: string;
  data: any;
}) => {
  // const idBuffer = Buffer.from(userId, "utf-8");
  const idBuffer = Buffer.alloc(32);
  idBuffer.write(userId);
  const combined = Buffer.concat([idBuffer, data]);
  return combined;
};
