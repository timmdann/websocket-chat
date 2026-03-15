import { useState } from "react";
import {
  Box,
  Typography,
  Avatar,
  IconButton,
  TextField,
  InputAdornment,
  Divider,
  Tooltip,
  Chip,
  Drawer,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Search,
  Logout,
  VolumeOff,
  VolumeUp,
  Block,
  CheckCircle,
} from "@mui/icons-material";
import type { User, UserListItem } from "../types";
import { getSocket } from "../services/socket";
import { getAvatarUrl } from "../utils/gravatar";

interface Props {
  onlineUsers: User[];
  currentUser: User;
  onLogout: () => void;
  allUsers: UserListItem[];
  open: boolean;
  onClose: () => void;
}

export const ChatSidebar = ({
  onlineUsers,
  currentUser,
  onLogout,
  allUsers,
  open,
  onClose,
}: Props) => {
  const [search, setSearch] = useState("");
  const socket = getSocket();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleBan = (userId: number) => {
    socket?.emit("ban", { userId });
  };

  const handleUnban = (userId: number) => {
    socket?.emit("unban", { userId });
  };

  const handleMute = (userId: number) => {
    socket?.emit("mute", { userId });
  };

  const handleUnmute = (userId: number) => {
    socket?.emit("unmute", { userId });
  };

  const isOnline = (userId: number) => {
    return onlineUsers.some((u) => u.id === userId);
  };

  const displayUsers = currentUser.isAdmin
    ? allUsers.filter((u) =>
        u.username.toLowerCase().includes(search.toLowerCase()),
      )
    : onlineUsers.filter((u) =>
        u.username.toLowerCase().includes(search.toLowerCase()),
      );

  const sidebarContent = (
    <Box
      sx={{
        width: 280,
        borderLeft: isMobile ? "none" : "1px solid",
        borderColor: "divider",
        display: "flex",
        flexDirection: "column",
        height: isMobile ? "100%" : "100vh",
      }}
    >
      <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 1 }}>
        <Avatar
          src={getAvatarUrl(currentUser.username, 40)}
          sx={{ bgcolor: currentUser.color, width: 40, height: 40 }}
        >
          {currentUser.username[0].toUpperCase()}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="subtitle2" fontWeight={600}>
            {currentUser.username}
          </Typography>
          {currentUser.isAdmin && (
            <Typography variant="caption" color="primary">
              admin
            </Typography>
          )}
        </Box>
        <Tooltip title="Logout">
          <IconButton size="small" onClick={onLogout}>
            <Logout fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Divider />

      <Box sx={{ p: 1 }}>
        <TextField
          size="small"
          fullWidth
          placeholder="Search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Search fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", px: 1 }}>
        <Typography variant="caption" color="text.secondary" sx={{ px: 1 }}>
          {currentUser.isAdmin
            ? `All users — ${displayUsers.length}`
            : `Online — ${displayUsers.length}`}
        </Typography>

        {displayUsers.map((user) => {
          const online = currentUser.isAdmin ? isOnline(user.id) : true;
          const isCurrentUser = user.id === currentUser.id;

          return (
            <Box
              key={user.id}
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                p: 1,
                borderRadius: 1,
                opacity: currentUser.isAdmin && !online ? 0.5 : 1,
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <Box sx={{ position: "relative", flexShrink: 0 }}>
                <Avatar
                  src={getAvatarUrl(user.username, 32)}
                  sx={{
                    bgcolor: user.color,
                    width: 32,
                    height: 32,
                    fontSize: 14,
                  }}
                >
                  {user.username[0].toUpperCase()}
                </Avatar>
                {currentUser.isAdmin && (
                  <Box
                    sx={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      bgcolor: online ? "success.main" : "grey.400",
                      border: "2px solid white",
                    }}
                  />
                )}
              </Box>

              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography variant="body2" noWrap>
                  {user.username}
                </Typography>
                <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                  {user.isAdmin && (
                    <Chip
                      label="admin"
                      size="small"
                      color="primary"
                      sx={{ height: 16, fontSize: 10 }}
                    />
                  )}
                  {currentUser.isAdmin && (user as UserListItem).isBanned && (
                    <Chip
                      label="banned"
                      size="small"
                      color="error"
                      sx={{ height: 16, fontSize: 10 }}
                    />
                  )}
                  {currentUser.isAdmin && (user as UserListItem).isMuted && (
                    <Chip
                      label="muted"
                      size="small"
                      color="warning"
                      sx={{ height: 16, fontSize: 10 }}
                    />
                  )}
                </Box>
              </Box>

              {currentUser.isAdmin && !isCurrentUser && (
                <Box sx={{ display: "flex", flexShrink: 0 }}>
                  <Tooltip
                    title={(user as UserListItem).isMuted ? "Unmute" : "Mute"}
                  >
                    <IconButton
                      size="small"
                      onClick={() =>
                        (user as UserListItem).isMuted
                          ? handleUnmute(user.id)
                          : handleMute(user.id)
                      }
                    >
                      {(user as UserListItem).isMuted ? (
                        <VolumeUp fontSize="small" color="warning" />
                      ) : (
                        <VolumeOff fontSize="small" />
                      )}
                    </IconButton>
                  </Tooltip>
                  <Tooltip
                    title={(user as UserListItem).isBanned ? "Unban" : "Ban"}
                  >
                    <IconButton
                      size="small"
                      onClick={() =>
                        (user as UserListItem).isBanned
                          ? handleUnban(user.id)
                          : handleBan(user.id)
                      }
                    >
                      {(user as UserListItem).isBanned ? (
                        <CheckCircle fontSize="small" color="success" />
                      ) : (
                        <Block fontSize="small" color="error" />
                      )}
                    </IconButton>
                  </Tooltip>
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer anchor="right" open={open} onClose={onClose}>
        {sidebarContent}
      </Drawer>
    );
  }

  return sidebarContent;
};
