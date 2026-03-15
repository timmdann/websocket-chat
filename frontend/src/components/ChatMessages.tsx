import { Box, Typography, Paper, Avatar } from "@mui/material";
import type { Message, User } from "../types";
import { getAvatarUrl } from "../utils/gravatar";

interface Props {
  messages: Message[];
  currentUser: User;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
}

export const ChatMessages = ({
  messages,
  currentUser,
  messagesEndRef,
}: Props) => {
  return (
    <Box
      sx={{
        flex: 1,
        overflowY: "auto",
        p: 2,
        display: "flex",
        flexDirection: "column",
        gap: 1,
      }}
    >
      {messages.map((message) => {
        const isOwn = message.userId === currentUser.id;

        return (
          <Box
            key={message.id}
            sx={{
              display: "flex",
              flexDirection: isOwn ? "row-reverse" : "row",
              alignItems: "flex-end",
              gap: 1,
            }}
          >
            {!isOwn && (
              <Avatar
                src={getAvatarUrl(message.user.username, 32)}
                sx={{ bgcolor: message.user.color, width: 32, height: 32, fontSize: 14, flexShrink: 0 }}
              >
                {message.user.username[0].toUpperCase()}
              </Avatar>
            )}
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: isOwn ? "flex-end" : "flex-start",
                maxWidth: { xs: "85%", sm: "calc(70vw - 40px)" },
              }}
            >
              {!isOwn && (
                <Typography
                  variant="caption"
                  sx={{
                    color: message.user.color,
                    fontWeight: 600,
                    mb: 0.5,
                    ml: 1,
                  }}
                >
                  {message.user.username}
                </Typography>
              )}
              <Paper
                sx={{
                  px: 2,
                  py: 1,
                  backgroundColor: isOwn ? "primary.main" : "grey.100",
                  color: isOwn ? "white" : "text.primary",
                  borderRadius: isOwn
                    ? "16px 16px 4px 16px"
                    : "16px 16px 16px 4px",
                }}
              >
                <Typography variant="body2">{message.content}</Typography>
              </Paper>
              <Typography
                variant="caption"
                sx={{ color: "text.disabled", mt: 0.5, mx: 1 }}
              >
                {new Date(message.createdAt).toLocaleTimeString()}
              </Typography>
            </Box>
          </Box>
        );
      })}
      <div ref={messagesEndRef} />
    </Box>
  );
};
