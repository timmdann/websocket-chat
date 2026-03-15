import { Server, Socket } from "socket.io";
import { onlineUsersStore } from "../store/online-users.store";
import { userRepository } from "../repositories/user.repository";
import { messageRepository } from "../repositories/message.repository";
import { logger } from "../config/logger";
import type { TokenPayload } from "../middleware/socket.middleware";

const MESSAGE_COOLDOWN_MS = 15_000;

// Broadcasts updated full user list only to connected admins
const broadcastAdminUserList = async (io: Server): Promise<void> => {
  const allUsers = await userRepository.findAll();
  for (const [, s] of io.sockets.sockets) {
    if ((s.data.user as TokenPayload | undefined)?.isAdmin) {
      s.emit("users_list", allUsers);
    }
  }
};

export const registerChatHandlers = (io: Server, socket: Socket) => {
  const user = socket.data.user as TokenPayload;

  // Checks admin role from the in-memory store (populated from DB on join),
  // not from the JWT token — avoids stale role after token is issued.
  const assertAdmin = (): boolean => {
    const onlineUser = onlineUsersStore.getById(user.id);
    if (!onlineUser?.isAdmin) {
      socket.disconnect(true);
      return false;
    }
    return true;
  };

  const handleJoin = async () => {
    try {
      const dbUser = await userRepository.findById(user.id);

      if (!dbUser || dbUser.isBanned) {
        socket.disconnect(true);
        return;
      }

      // Disconnect existing session before registering the new one
      // to avoid race conditions in handleDisconnect
      const existingEntry = onlineUsersStore.getById(user.id);
      if (existingEntry) {
        const oldSocket = io.sockets.sockets.get(existingEntry.socketId);
        oldSocket?.emit("force_disconnect", {
          message: "You have been logged in from another device.",
        });
        oldSocket?.disconnect(true);
        onlineUsersStore.remove(user.id);
      }

      // Store isAdmin from DB — JWT could be stale if role changed
      onlineUsersStore.add({
        id: dbUser.id,
        username: dbUser.username,
        color: dbUser.color,
        isAdmin: dbUser.isAdmin,
        socketId: socket.id,
        isBanned: dbUser.isBanned,
        isMuted: dbUser.isMuted,
        lastMessageAt: null,
      });

      // Also sync isAdmin in socket.data so broadcastAdminUserList works correctly
      socket.data.user = { ...user, isAdmin: dbUser.isAdmin };

      if (dbUser.isMuted) {
        socket.emit("muted");
      }

      const messages = await messageRepository.getLast20();
      socket.emit("messages_history", messages);

      io.emit("users_online", onlineUsersStore.getAll());

      // Notify all connected admins (including this user if admin)
      await broadcastAdminUserList(io);

      logger.info(`${dbUser.username} joined the chat`);
    } catch (err) {
      logger.error({ err }, "Error in handleJoin");
      socket.disconnect(true);
    }
  };

  const handleDisconnect = async () => {
    const onlineUser = onlineUsersStore.getBySocketId(socket.id);
    if (onlineUser) {
      onlineUsersStore.remove(onlineUser.id);
      io.emit("users_online", onlineUsersStore.getAll());
      try {
        await broadcastAdminUserList(io);
      } catch (err) {
        logger.error({ err }, "Error broadcasting user list on disconnect");
      }
      logger.info(`${onlineUser.username} left the chat`);
    }
  };

  const handleSendMessage = async (data: { content: string }) => {
    try {
      const onlineUser = onlineUsersStore.getById(user.id);

      if (!onlineUser || onlineUser.isBanned || onlineUser.isMuted) {
        return;
      }

      const now = Date.now();
      if (
        onlineUser.lastMessageAt !== null &&
        now - onlineUser.lastMessageAt < MESSAGE_COOLDOWN_MS
      ) {
        return;
      }

      const content = data.content?.trim();
      if (!content || content.length === 0 || content.length > 200) {
        return;
      }

      // Update timestamp before async DB call to prevent concurrent sends
      onlineUsersStore.updateLastMessageAt(user.id, now);

      const message = await messageRepository.create(user.id, content);
      io.emit("new_message", message);
    } catch (err) {
      logger.error({ err }, "Error in handleSendMessage");
      socket.disconnect(true);
    }
  };

  const handleBan = async (data: { userId: number }) => {
    if (!assertAdmin()) return;
    try {
      const targetUser = await userRepository.findById(data.userId);
      if (!targetUser) return;

      await userRepository.update(data.userId, { isBanned: true });
      onlineUsersStore.updateBanStatus(data.userId, true);

      const onlineTarget = onlineUsersStore.getById(data.userId);
      if (onlineTarget) {
        const targetSocket = io.sockets.sockets.get(onlineTarget.socketId);
        targetSocket?.emit("banned", { message: "You have been banned." });
        targetSocket?.disconnect(true);
      }

      await broadcastAdminUserList(io);
    } catch (err) {
      logger.error({ err }, "Error in handleBan");
      socket.disconnect(true);
    }
  };

  const handleUnban = async (data: { userId: number }) => {
    if (!assertAdmin()) return;
    try {
      await userRepository.update(data.userId, { isBanned: false });
      onlineUsersStore.updateBanStatus(data.userId, false);
      await broadcastAdminUserList(io);
    } catch (err) {
      logger.error({ err }, "Error in handleUnban");
      socket.disconnect(true);
    }
  };

  const handleMute = async (data: { userId: number }) => {
    if (!assertAdmin()) return;
    try {
      await userRepository.update(data.userId, { isMuted: true });
      onlineUsersStore.updateMuteStatus(data.userId, true);

      const onlineTarget = onlineUsersStore.getById(data.userId);
      if (onlineTarget) {
        io.to(onlineTarget.socketId).emit("muted");
      }

      io.emit("users_online", onlineUsersStore.getAll());
      await broadcastAdminUserList(io);
    } catch (err) {
      logger.error({ err }, "Error in handleMute");
      socket.disconnect(true);
    }
  };

  const handleUnmute = async (data: { userId: number }) => {
    if (!assertAdmin()) return;
    try {
      await userRepository.update(data.userId, { isMuted: false });
      onlineUsersStore.updateMuteStatus(data.userId, false);

      const onlineTarget = onlineUsersStore.getById(data.userId);
      if (onlineTarget) {
        io.to(onlineTarget.socketId).emit("unmuted");
      }

      io.emit("users_online", onlineUsersStore.getAll());
      await broadcastAdminUserList(io);
    } catch (err) {
      logger.error({ err }, "Error in handleUnmute");
      socket.disconnect(true);
    }
  };

  const handleGetUsers = async () => {
    if (!assertAdmin()) return;
    try {
      const allUsers = await userRepository.findAll();
      socket.emit("users_list", allUsers);
    } catch (err) {
      logger.error({ err }, "Error in handleGetUsers");
      socket.disconnect(true);
    }
  };

  socket.on("join", handleJoin);
  socket.on("send_message", handleSendMessage);
  socket.on("ban", handleBan);
  socket.on("unban", handleUnban);
  socket.on("mute", handleMute);
  socket.on("unmute", handleUnmute);
  socket.on("get_users", handleGetUsers);
  socket.on("disconnect", handleDisconnect);
};
