import { Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { env } from "../config/env";

export interface TokenPayload {
  id: number;
  username: string;
  isAdmin: boolean;
}

export const socketAuthMiddleware = (
  socket: Socket,
  next: (err?: Error) => void,
) => {
  const token =
    socket.handshake.auth.token ||
    socket.handshake.query.token;

  if (!token) {
    return next(new Error("Authentication error: no token."));
  }

  try {
    const payload = jwt.verify(token as string, env.JWT_SECRET) as TokenPayload;
    socket.data.user = payload;
    next();
  } catch {
    next(new Error("Authentication error: invalid token."));
  }
};
