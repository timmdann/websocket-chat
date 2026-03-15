import { prisma } from "../config/database";

export const messageRepository = {
  getLast20: async () => {
    const messages = await prisma.message.findMany({
      take: 20,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: {
            username: true,
            color: true,
          },
        },
      },
    });
    return messages.reverse();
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
