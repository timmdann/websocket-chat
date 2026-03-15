import { prisma } from "../config/database";
import { Prisma } from "../generated/prisma/client";

type TxClient = Omit<
  typeof prisma,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$extends"
>;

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

  // Atomically creates a user and determines if they're the first (admin).
  // Uses serializable isolation to prevent the race condition where two
  // simultaneous registrations both see userCount=0 and both become admins.
  createInitial: (data: {
    username: string;
    password?: string;
    googleId?: string;
    email?: string;
    color: string;
  }) => {
    return prisma.$transaction(
      async (tx: TxClient) => {
        const adminExists = await tx.user.findFirst({ where: { isAdmin: true } });
        return tx.user.create({ data: { ...data, isAdmin: !adminExists } });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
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
