import { useState, useRef } from "react";
import { Box, TextField, IconButton, Typography } from "@mui/material";
import { Send } from "@mui/icons-material";

interface Props {
  onSend: (content: string) => void;
  isMuted: boolean;
}

const COOLDOWN_SECONDS = 15;
const MAX_LENGTH = 200;

export const ChatInput = ({ onSend, isMuted }: Props) => {
  const [message, setMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const cooldownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCooldown = () => {
    setCooldown(COOLDOWN_SECONDS);
    cooldownRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(cooldownRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed || trimmed.length > MAX_LENGTH || cooldown > 0 || isMuted)
      return;

    onSend(trimmed);
    setMessage("");
    startCooldown();
  };

  const charsLeft = MAX_LENGTH - message.length;

  return (
    <Box sx={{ p: { xs: 1, sm: 2 }, borderTop: "1px solid", borderColor: "divider" }}>
      {isMuted && (
        <Typography
          variant="caption"
          color="error"
          sx={{ mb: 1, display: "block" }}
        >
          You are muted and cannot send messages.
        </Typography>
      )}
      <Box sx={{ display: "flex", gap: 1, alignItems: "flex-end" }}>
        <Box sx={{ flex: 1 }}>
          <TextField
            fullWidth
            placeholder={isMuted ? "You are muted..." : "Type a message..."}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            disabled={isMuted}
            multiline
            maxRows={3}
            inputProps={{ maxLength: MAX_LENGTH }}
          />
          <Box
            sx={{ display: "flex", justifyContent: "space-between", mt: 0.5 }}
          >
            <Typography
              variant="caption"
              color={charsLeft < 20 ? "error" : "text.disabled"}
            >
              {charsLeft} characters left
            </Typography>
            {cooldown > 0 && (
              <Typography variant="caption" color="warning.main">
                Wait {cooldown}s
              </Typography>
            )}
          </Box>
        </Box>
        <IconButton
          color="primary"
          onClick={handleSend}
          disabled={isMuted || cooldown > 0 || !message.trim()}
          sx={{ mb: 3 }}
        >
          <Send />
        </IconButton>
      </Box>
    </Box>
  );
};
