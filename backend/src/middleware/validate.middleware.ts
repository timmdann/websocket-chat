import type { Request, Response, NextFunction } from "express";
import { z } from "zod";

export const NICKNAME_REGEX = /^[a-zA-Z0-9_]{3,}$/;

const loginSchema = z.object({
  username: z.string().regex(
    NICKNAME_REGEX,
    "Invalid username. Min 3 chars, only letters, numbers and underscore.",
  ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters.")
    .max(128, "Password must be at most 128 characters."),
});

export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    const message =
      result.error.issues[0]?.message ?? "Validation error.";
    res.status(400).json({ message });
    return;
  }
  next();
};
