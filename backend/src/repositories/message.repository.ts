import { prisma } from "../config/database";

export const messageRepository = {
  getLast20: () => {
    return prisma.message.findMany({
      take: 20,
      orderBy: { createdAt: "asc" },
      include: {
        user: {
          select: {
            username: true,
            color: true,
          },
        },
      },
    });
  },

  create: (userId: number, content: string) => {
    return prisma.message.create({
      data: { userId, content },
      include: {
        user: {
          select: {
            username: true,
            color: true,
          },
        },
      },
    });
  },
};
