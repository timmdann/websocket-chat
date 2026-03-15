import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { loginRequest } from "../api/auth.api";
import { authStore } from "../store/auth.store";

export const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(searchParams.get("error") ?? "");
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = () => {
    window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`;
  };

  const handleLogin = async () => {
    setError("");
    setLoading(true);

    try {
      const data = await loginRequest(username, password);
      authStore.saveAuth(data.token, data.user);
      navigate("/chat");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="xs">
      <Box sx={{ mt: { xs: 8, sm: 16 }, display: "flex", flexDirection: "column", gap: 2 }}>
        <Typography variant="h5" textAlign="center" fontWeight={600}>
          Welcome to Chat
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <TextField
          label="User name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          fullWidth
        />

        <TextField
          label="Password"
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          fullWidth
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
        />

        <Button
          variant="contained"
          fullWidth
          onClick={handleLogin}
          disabled={loading}
          sx={{ py: 1.5 }}
        >
          {loading ? "Loading..." : "LOG IN"}
        </Button>

        <Divider>or</Divider>

        <Button
          variant="outlined"
          fullWidth
          onClick={handleGoogleLogin}
          sx={{ py: 1.5, gap: 1 }}
          startIcon={
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              width={20}
              height={20}
              alt="Google"
            />
          }
        >
          Sign in with Google
        </Button>
      </Box>
    </Container>
  );
};
