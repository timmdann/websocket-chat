import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Alert,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Menu } from "@mui/icons-material";
import { authStore } from "../store/auth.store";
import { connectSocket, disconnectSocket, getSocket } from "../services/socket";
import type { Message, User, UserListItem } from "../types";
import { ChatSidebar } from "../components/ChatSidebar";
import { ChatMessages } from "../components/ChatMessages";
import { ChatInput } from "../components/ChatInput";

export const ChatPage = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [isMuted, setIsMuted] = useState(false);
  const [allUsers, setAllUsers] = useState<UserListItem[]>([]);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const currentUser = authStore.getUser();
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const token = authStore.getToken();
    if (!token || !currentUser) {
      navigate("/login");
      return;
    }

    const socket = connectSocket(token);

    socket.on("connect", () => {
      setConnectionError(null);
      socket.emit("join");
    });

    socket.on("connect_error", (err) => {
      setConnectionError(err.message);
    });

    socket.on("messages_history", (data: Message[]) => {
      setMessages(data);
    });

    socket.on("new_message", (message: Message) => {
      setMessages((prev) => {
        const next = [...prev, message];
        return next.length > 100 ? next.slice(-100) : next;
      });
    });

    socket.on("users_online", (users: User[]) => {
      setOnlineUsers(users);
    });

    socket.on("force_disconnect", () => {
      authStore.clear();
      disconnectSocket();
      navigate("/login");
    });

    socket.on("banned", () => {
      authStore.clear();
      disconnectSocket();
      navigate("/login");
    });

    socket.on("users_list", (users: UserListItem[]) => {
      setAllUsers(users);
    });

    socket.on("muted", () => {
      setIsMuted(true);
    });

    socket.on("unmuted", () => {
      setIsMuted(false);
    });

    return () => {
      socket.off("connect");
      socket.off("connect_error");
      socket.off("messages_history");
      socket.off("new_message");
      socket.off("users_online");
      socket.off("force_disconnect");
      socket.off("banned");
      socket.off("users_list");
      socket.off("muted");
      socket.off("unmuted");
    };
  }, [navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (content: string) => {
    const socket = getSocket();
    if (socket) {
      socket.emit("send_message", { content });
    }
  };

  const handleLogout = () => {
    authStore.clear();
    disconnectSocket();
    navigate("/login");
  };

  if (!currentUser) {
    return null;
  }

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <Box
        sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}
      >
        {isMobile && (
          <AppBar position="static" color="default" elevation={1}>
            <Toolbar variant="dense">
              <Typography variant="h6" sx={{ flex: 1, fontWeight: 600 }}>
                Chat
              </Typography>
              <IconButton edge="end" onClick={() => setSidebarOpen(true)}>
                <Menu />
              </IconButton>
            </Toolbar>
          </AppBar>
        )}
        {connectionError && (
          <Alert severity="error" sx={{ m: 1 }}>
            Connection error: {connectionError}
          </Alert>
        )}
        <ChatMessages
          messages={messages}
          currentUser={currentUser}
          messagesEndRef={messagesEndRef}
        />
        <ChatInput onSend={handleSendMessage} isMuted={isMuted} />
      </Box>
      <ChatSidebar
        onlineUsers={onlineUsers}
        currentUser={currentUser}
        onLogout={handleLogout}
        allUsers={allUsers}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
    </Box>
  );
};
