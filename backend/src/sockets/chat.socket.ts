import { Server, Socket } from "socket.io";
import { onlineUsersStore } from "../config/online-users";
import { userRepository } from "../repositories/user.repository";
import { messageRepository } from "../repositories/message.repository";
import { TokenPayload } from "../middleware/socket.middleware";

export const registerChatHandlers = (io: Server, socket: Socket) => {
  const user = socket.data.user as TokenPayload;

  const handleJoin = async () => {
    try {
      const dbUser = await userRepository.findById(user.id);

      if (!dbUser || dbUser.isBanned) {
        socket.disconnect();
        return;
      }

      const existingUser = onlineUsersStore.getById(user.id);
      if (existingUser) {
        io.to(existingUser.socketId).emit("force_disconnect", {
          message: "You have been logged in from another device.",
        });
      }

      onlineUsersStore.add({
        id: dbUser.id,
        username: dbUser.username,
        color: dbUser.color,
        isAdmin: dbUser.isAdmin,
        socketId: socket.id,
      });

      if (dbUser.isMuted) {
        socket.emit("muted");
      }

      const messages = await messageRepository.getLast20();
      socket.emit("messages_history", messages);

      if (dbUser.isAdmin) {
        const allUsers = await userRepository.findAll();
        socket.emit("users_list", allUsers);
      }

      io.emit("users_online", onlineUsersStore.getAll());

      console.log(`${dbUser.username} joined the chat`);
    } catch {
      socket.disconnect();
    }
  };

  const handleDisconnect = () => {
    const onlineUser = onlineUsersStore.getBySocketId(socket.id);
    if (onlineUser) {
      onlineUsersStore.remove(onlineUser.id);
      io.emit("users_online", onlineUsersStore.getAll());
      console.log(`${onlineUser.username} left the chat`);
    }
  };

  const handleSendMessage = async (data: { content: string }) => {
    try {
      const dbUser = await userRepository.findById(user.id);

      if (!dbUser || dbUser.isBanned || dbUser.isMuted) {
        return;
      }

      const content = data.content?.trim();

      if (!content || content.length === 0 || content.length > 200) {
        return;
      }

      const message = await messageRepository.create(user.id, content);
      io.emit("new_message", message);
    } catch {
      socket.disconnect();
    }
  };

  const handleBan = async (data: { userId: number }) => {
    try {
      if (!user.isAdmin) {
        socket.disconnect();
        return;
      }

      const targetUser = await userRepository.findById(data.userId);
      if (!targetUser) return;

      await userRepository.update(data.userId, { isBanned: true });

      const onlineTarget = onlineUsersStore.getById(data.userId);
      if (onlineTarget) {
        io.to(onlineTarget.socketId).emit("banned", {
          message: "You have been banned.",
        });
      }

      const allUsers = await userRepository.findAll();
      io.emit("users_list", allUsers);
    } catch {
      socket.disconnect();
    }
  };

  const handleUnban = async (data: { userId: number }) => {
    try {
      if (!user.isAdmin) {
        socket.disconnect();
        return;
      }

      await userRepository.update(data.userId, { isBanned: false });

      const allUsers = await userRepository.findAll();
      io.emit("users_list", allUsers);
    } catch {
      socket.disconnect();
    }
  };

  const handleMute = async (data: { userId: number }) => {
    try {
      if (!user.isAdmin) {
        socket.disconnect();
        return;
      }

      await userRepository.update(data.userId, { isMuted: true });

      const onlineTarget = onlineUsersStore.getById(data.userId);
      if (onlineTarget) {
        io.to(onlineTarget.socketId).emit("muted");
      }

      io.emit("users_online", onlineUsersStore.getAll());
      const allUsers = await userRepository.findAll();
      io.emit("users_list", allUsers);
    } catch {
      socket.disconnect();
    }
  };

  const handleUnmute = async (data: { userId: number }) => {
    try {
      if (!user.isAdmin) {
        socket.disconnect();
        return;
      }

      await userRepository.update(data.userId, { isMuted: false });

      const onlineTarget = onlineUsersStore.getById(data.userId);
      if (onlineTarget) {
        io.to(onlineTarget.socketId).emit("unmuted");
      }

      io.emit("users_online", onlineUsersStore.getAll());
      const allUsers = await userRepository.findAll();
      io.emit("users_list", allUsers);
    } catch {
      socket.disconnect();
    }
  };

  const handleGetUsers = async () => {
    try {
      if (!user.isAdmin) {
        socket.disconnect();
        return;
      }

      const allUsers = await userRepository.findAll();
      socket.emit("users_list", allUsers);
    } catch {
      socket.disconnect();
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
