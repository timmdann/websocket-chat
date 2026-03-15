import { Router } from "express";
import passport from "passport";
import { randomUUID } from "crypto";
import rateLimit from "express-rate-limit";
import { authController } from "../controllers/auth.controller";
import { authService } from "../services/auth.service";
import { validateLogin } from "../middleware/validate.middleware";
import { env, isGoogleAuthEnabled } from "../config/env";
import type { Request, Response, NextFunction } from "express";
import "../config/passport";

const router = Router();

interface GoogleProfile {
  id: string;
  displayName: string;
  emails?: Array<{ value: string }>;
}

interface OAuthCodeEntry {
  token: string;
  user: { id: number; username: string; color: string; isAdmin: boolean };
  expiresAt: number;
}

const oauthCodes = new Map<string, OAuthCodeEntry>();

const requireGoogleAuth = (_req: Request, res: Response, next: NextFunction): void => {
  if (!isGoogleAuthEnabled) {
    res.status(503).json({ message: "Google OAuth is not configured on this server." });
    return;
  }
  next();
};

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again later." },
});

router.post("/login", loginRateLimiter, validateLogin, authController.login);

router.get(
  "/google",
  requireGoogleAuth,
  passport.authenticate("google", { scope: ["profile", "email"] }),
);

router.get(
  "/google/callback",
  requireGoogleAuth,
  passport.authenticate("google", {
    failureRedirect: `${env.FRONTEND_URL}/login?error=google_failed`,
    session: false,
  }),
  async (req, res) => {
    try {
      const profile = req.user as GoogleProfile;
      const googleId = profile.id;
      const email = profile.emails?.[0]?.value ?? "";
      const displayName = profile.displayName ?? "";

      const { token, user } = await authService.googleLogin(
        googleId,
        email,
        displayName,
      );

      const code = randomUUID();
      oauthCodes.set(code, { token, user, expiresAt: Date.now() + 60_000 });

      // Clean up expired codes
      for (const [k, v] of oauthCodes.entries()) {
        if (v.expiresAt < Date.now()) oauthCodes.delete(k);
      }

      res.redirect(`${env.FRONTEND_URL}/auth/callback?code=${code}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Auth failed";
      res.redirect(
        `${env.FRONTEND_URL}/login?error=${encodeURIComponent(message)}`,
      );
    }
  },
);

// One-time code exchange — returns token + user without exposing JWT in URL
router.get("/token", (req, res) => {
  const code = req.query.code as string | undefined;

  if (!code) {
    res.status(400).json({ message: "Code is required." });
    return;
  }

  const entry = oauthCodes.get(code);

  if (!entry || entry.expiresAt < Date.now()) {
    oauthCodes.delete(code);
    res.status(400).json({ message: "Invalid or expired code." });
    return;
  }

  oauthCodes.delete(code);
  res.json({ token: entry.token, user: entry.user });
});

export default router;
