import { prisma } from "../config/database";

export const userRepository = {
  findByUsername: (username: string) => {
    return prisma.user.findUnique({ where: { username } });
  },

  findById: (id: number) => {
    return prisma.user.findUnique({ where: { id } });
  },

  findByGoogleId: (googleId: string) => {
    return prisma.user.findUnique({ where: { googleId } });
  },

  create: (data: {
    username: string;
    password?: string;
    googleId?: string;
    email?: string;
    color: string;
    isAdmin: boolean;
  }) => {
    return prisma.user.create({ data });
  },

  count: () => {
    return prisma.user.count();
  },

  update: (
    id: number,
    data: Partial<{
      isBanned: boolean;
      isMuted: boolean;
    }>,
  ) => {
    return prisma.user.update({ where: { id }, data });
  },

  findAll: () => {
    return prisma.user.findMany({
      select: {
        id: true,
        username: true,
        color: true,
        isAdmin: true,
        isBanned: true,
        isMuted: true,
      },
    });
  },
};
