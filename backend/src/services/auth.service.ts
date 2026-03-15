import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { userRepository } from "../repositories/user.repository";
import { getRandomColor } from "../utils/colors";
import { NICKNAME_REGEX } from "../middleware/validate.middleware";
import { env } from "../config/env";

export const authService = {
  login: async (username: string, password: string) => {
    if (!NICKNAME_REGEX.test(username)) {
      throw new Error(
        "Invalid username. Min 3 chars, only letters, numbers and underscore.",
      );
    }

    let user = await userRepository.findByUsername(username);

    if (!user) {
      const hashedPassword = await bcrypt.hash(password, 10);
      user = await userRepository.createInitial({
        username,
        password: hashedPassword,
        color: getRandomColor(),
      });
    } else {
      if (!user.password) {
        throw new Error(
          "This account uses Google sign-in. Please log in with Google.",
        );
      }
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error("Invalid password.");
      }
    }

    if (user.isBanned) {
      throw new Error("You are banned.");
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, isAdmin: user.isAdmin },
      env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        color: user.color,
        isAdmin: user.isAdmin,
      },
    };
  },

  googleLogin: async (
    googleId: string,
    email: string,
    displayName: string,
  ) => {
    let user = await userRepository.findByGoogleId(googleId);

    if (!user) {
      let username = displayName
        .replace(/\s+/g, "_")
        .replace(/[^a-zA-Z0-9_]/g, "");
      if (username.length < 3) username = `user_${googleId.slice(0, 8)}`;

      const existingByUsername = await userRepository.findByUsername(username);
      if (existingByUsername) {
        username = `${username}_${googleId.slice(0, 4)}`;
      }

      user = await userRepository.createInitial({
        username,
        googleId,
        email,
        color: getRandomColor(),
      });
    }

    if (user.isBanned) {
      throw new Error("You are banned.");
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, isAdmin: user.isAdmin },
      env.JWT_SECRET,
      { expiresIn: "24h" },
    );

    return {
      token,
      user: {
        id: user.id,
        username: user.username,
        color: user.color,
        isAdmin: user.isAdmin,
      },
    };
  },
};
