import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { userRepository } from "../repositories/user.repository";

const NICKNAME_REGEX = /^[a-zA-Z0-9_]{3,}$/;

const COLORS = [
  "#e74c3c",
  "#e67e22",
  "#f1c40f",
  "#2ecc71",
  "#1abc9c",
  "#3498db",
  "#9b59b6",
  "#e91e63",
];

const getRandomColor = (): string => {
  return COLORS[Math.floor(Math.random() * COLORS.length)]!;
};

export const authService = {
  login: async (username: string, password: string) => {
    if (!NICKNAME_REGEX.test(username)) {
      throw new Error(
        "Invalid username. Min 3 chars, only letters, numbers and underscore.",
      );
    }

    const userCount = await userRepository.count();
    let user = await userRepository.findByUsername(username);

    if (!user) {
      const hashedPassword = await bcrypt.hash(password, 10);
      const isFirstUser = userCount === 0;

      user = await userRepository.create({
        username,
        password: hashedPassword,
        color: getRandomColor(),
        isAdmin: isFirstUser,
      });
    } else {
      if (!user.password) {
        throw new Error("This account uses Google sign-in. Please log in with Google.");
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
      process.env.JWT_SECRET!,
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

  googleLogin: async (googleId: string, email: string, displayName: string) => {
    let user = await userRepository.findByGoogleId(googleId);

    if (!user) {
      let username = displayName.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_]/g, "");
      if (username.length < 3) username = `user_${googleId.slice(0, 8)}`;

      const existingByUsername = await userRepository.findByUsername(username);
      if (existingByUsername) {
        username = `${username}_${googleId.slice(0, 4)}`;
      }

      const userCount = await userRepository.count();
      user = await userRepository.create({
        username,
        googleId,
        email,
        color: getRandomColor(),
        isAdmin: userCount === 0,
      });
    }

    if (user.isBanned) {
      throw new Error("You are banned.");
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, isAdmin: user.isAdmin },
      process.env.JWT_SECRET!,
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
