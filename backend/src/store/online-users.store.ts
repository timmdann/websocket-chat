export interface OnlineUser {
  id: number;
  username: string;
  color: string;
  isAdmin: boolean;
  socketId: string;
  isBanned: boolean;
  isMuted: boolean;
  lastMessageAt: number | null;
}

export interface PublicUser {
  id: number;
  username: string;
  color: string;
  isAdmin: boolean;
}

const onlineUsers = new Map<number, OnlineUser>();
const socketToUserId = new Map<string, number>();

export const onlineUsersStore = {
  add: (user: OnlineUser) => {
    onlineUsers.set(user.id, user);
    socketToUserId.set(user.socketId, user.id);
  },

  remove: (userId: number) => {
    const user = onlineUsers.get(userId);
    if (user) {
      socketToUserId.delete(user.socketId);
    }
    onlineUsers.delete(userId);
  },

  getAll: (): PublicUser[] => {
    return Array.from(onlineUsers.values()).map(
      ({ id, username, color, isAdmin }) => ({ id, username, color, isAdmin }),
    );
  },

  getBySocketId: (socketId: string): OnlineUser | undefined => {
    const userId = socketToUserId.get(socketId);
    return userId !== undefined ? onlineUsers.get(userId) : undefined;
  },

  getById: (userId: number): OnlineUser | undefined => {
    return onlineUsers.get(userId);
  },

  has: (userId: number): boolean => {
    return onlineUsers.has(userId);
  },

  updateLastMessageAt: (userId: number, timestamp: number): void => {
    const user = onlineUsers.get(userId);
    if (user) {
      onlineUsers.set(userId, { ...user, lastMessageAt: timestamp });
    }
  },

  updateMuteStatus: (userId: number, isMuted: boolean): void => {
    const user = onlineUsers.get(userId);
    if (user) {
      onlineUsers.set(userId, { ...user, isMuted });
    }
  },

  updateBanStatus: (userId: number, isBanned: boolean): void => {
    const user = onlineUsers.get(userId);
    if (user) {
      onlineUsers.set(userId, { ...user, isBanned });
    }
  },
};
