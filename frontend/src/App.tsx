import { Routes, Route, Navigate } from "react-router-dom";
import { LoginPage } from "./pages/LoginPage";
import { ChatPage } from "./pages/ChatPage";
import { AuthCallbackPage } from "./pages/AuthCallbackPage";
import { authStore } from "./store/auth.store";

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  return authStore.isAuthenticated() ? (
    <>{children}</>
  ) : (
    <Navigate to="/login" />
  );
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  return !authStore.isAuthenticated() ? (
    <>{children}</>
  ) : (
    <Navigate to="/chat" />
  );
};

const App = () => {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <PublicRoute>
            <LoginPage />
          </PublicRoute>
        }
      />
      <Route
        path="/chat"
        element={
          <PrivateRoute>
            <ChatPage />
          </PrivateRoute>
        }
      />
      <Route path="/auth/callback" element={<AuthCallbackPage />} />
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
};

export default App;
