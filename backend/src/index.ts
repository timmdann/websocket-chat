import express from "express";
import cors from "cors";
import session from "express-session";
import passport from "passport";
import { createServer } from "http";
import { Server } from "socket.io";
import { env } from "./config/env";
import { prisma } from "./config/database";
import { logger } from "./config/logger";
import authRoutes from "./routes/auth.routes";
import { socketAuthMiddleware } from "./middleware/socket.middleware";
import { registerChatHandlers } from "./sockets/chat.socket";

const app = express();
const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: {
    origin: env.FRONTEND_URL,
    methods: ["GET", "POST"],
  },
});

app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(
  session({
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
  }),
);
app.use(passport.initialize());
app.use(passport.session());

app.use("/auth", authRoutes);

app.get("/status", (_req, res) => {
  res.json({ status: "ok" });
});

io.use(socketAuthMiddleware);

io.on("connection", (socket) => {
  logger.info({ socketId: socket.id }, "Socket connected");
  registerChatHandlers(io, socket);
});

const bootstrap = async () => {
  try {
    await prisma.$connect();
    logger.info("Database connected");
  } catch (err) {
    logger.error({ err }, "Failed to connect to database");
    process.exit(1);
  }

  httpServer.listen(Number(env.PORT), () => {
    logger.info(`Server running on port ${env.PORT}`);
  });
};

bootstrap();
