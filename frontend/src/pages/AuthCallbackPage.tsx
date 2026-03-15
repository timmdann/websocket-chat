import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";
import { authStore } from "../store/auth.store";
import type { User } from "../types";

const API_URL = import.meta.env.VITE_API_URL as string;

export const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const code = searchParams.get("code");

    if (!code) {
      navigate("/login");
      return;
    }

    fetch(`${API_URL}/auth/token?code=${encodeURIComponent(code)}`)
      .then((res) => {
        if (!res.ok) throw new Error("Invalid or expired code.");
        return res.json() as Promise<{ token: string; user: User }>;
      })
      .then(({ token, user }) => {
        authStore.saveAuth(token, user);
        navigate("/chat");
      })
      .catch(() => {
        navigate("/login");
      });
  }, [navigate, searchParams]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100vh",
        gap: 2,
      }}
    >
      <CircularProgress />
      <Typography color="text.secondary">Signing in...</Typography>
    </Box>
  );
};
