import type { AuthResponse } from "../types";

const API_URL = import.meta.env.VITE_API_URL as string;

export const loginRequest = async (
  username: string,
  password: string,
): Promise<AuthResponse> => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed.");
  }

  return data;
};
