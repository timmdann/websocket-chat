import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Box, CircularProgress, Typography } from "@mui/material";
import { authStore } from "../store/auth.store";

export const AuthCallbackPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]!));
      authStore.saveAuth(token, {
        id: payload.id,
        username: payload.username,
        color: payload.color ?? "#3498db",
        isAdmin: payload.isAdmin,
      });
      navigate("/chat");
    } catch {
      navigate("/login");
    }
  }, []);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: 2 }}>
      <CircularProgress />
      <Typography color="text.secondary">Signing in...</Typography>
    </Box>
  );
};
