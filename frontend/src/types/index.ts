export interface User {
  id: number;
  username: string;
  color: string;
  isAdmin: boolean;
  isBanned?: boolean;
  isMuted?: boolean;
  socketId?: string;
}

export interface Message {
  id: number;
  content: string;
  createdAt: string;
  userId: number;
  user: {
    username: string;
    color: string;
  };
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface UserListItem {
  id: number;
  username: string;
  color: string;
  isAdmin: boolean;
  isBanned: boolean;
  isMuted: boolean;
}
