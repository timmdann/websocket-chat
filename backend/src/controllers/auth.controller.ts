import { Request, Response } from "express";
import { authService } from "../services/auth.service";

export const authController = {
  login: async (req: Request, res: Response) => {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        res
          .status(400)
          .json({ message: "Username and password are required." });
        return;
      }

      const result = await authService.login(username, password);
      res.status(200).json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Server error.";
      res.status(400).json({ message });
    }
  },
};
