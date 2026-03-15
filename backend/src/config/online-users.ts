export interface OnlineUser {
  id: number;
  username: string;
  color: string;
  isAdmin: boolean;
  socketId: string;
}

const onlineUsers = new Map<number, OnlineUser>();

export const onlineUsersStore = {
  add: (user: OnlineUser) => {
    onlineUsers.set(user.id, user);
  },

  remove: (userId: number) => {
    onlineUsers.delete(userId);
  },

  getAll: (): OnlineUser[] => {
    return Array.from(onlineUsers.values());
  },

  getBySocketId: (socketId: string): OnlineUser | undefined => {
    return Array.from(onlineUsers.values()).find(
      (u) => u.socketId === socketId,
    );
  },

  getById: (userId: number): OnlineUser | undefined => {
    return onlineUsers.get(userId);
  },

  has: (userId: number): boolean => {
    return onlineUsers.has(userId);
  },
};
