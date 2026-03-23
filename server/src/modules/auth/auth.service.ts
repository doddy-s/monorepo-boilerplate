import { ForbiddenException } from "@/errors/HTTPExceptions/ForbiddenException";
import { NotFoundException } from "@/errors/HTTPExceptions/NotFoundException";
import { env } from "@/lib/env.lib";
import prisma from "@/lib/prisma.lib";
import { LoginMutationType } from "@mono/shared/types";
import { AccountType } from "prisma/generated/enums";

async function login({
  usernameOrEmail,
  password,
  accountType,
  deviceId,
}: LoginMutationType & { deviceId: string }) {
  const accountTypesThatNeedPassword: AccountType[] = [AccountType.EMPLOYEE];

  const account = await prisma.account.findFirst({
    where: {
      OR: [{ email: usernameOrEmail }, { username: usernameOrEmail }],
    },
    select: {
      id: true,
      password: true,
      deletedAt: true,
      type: true,
    },
  });

  if (!account) {
    throw new NotFoundException("Akun tidak ditemukan");
  }

  if (account.deletedAt) {
    throw new ForbiddenException("Akun nonaktif");
  }

  if (account.type !== accountType) {
    throw new ForbiddenException(
      "Akun tidak sesuai dengan tipe akun yang diminta",
    );
  }

  const isPasswordVerified = accountTypesThatNeedPassword.includes(accountType)
    ? await Bun.password.verify(password, account.password || "", "bcrypt")
    : true;

  if (!isPasswordVerified) {
    throw new ForbiddenException("Password salah");
  }

  const session = await prisma.session.upsert({
    where: { deviceId: deviceId || "" },
    create: {
      deviceId,
      lastSeen: new Date(),
      expiredAt: new Date(Date.now() + env.SESSION_EXPIRY * 1000),
      obsoleteAt: new Date(Date.now() + env.SESSION_OBSOLETE * 1000),
      account: { connect: { id: account.id } },
    },
    update: {
      lastSeen: new Date(),
      expiredAt: new Date(Date.now() + env.SESSION_EXPIRY * 1000),
      obsoleteAt: new Date(Date.now() + env.SESSION_OBSOLETE * 1000),
      account: { connect: { id: account.id } },
    },
  });

  return { sessionId: session.id };
}

async function refreshSession({
  sessionId,
  deviceId,
}: {
  sessionId: string;
  deviceId: string;
}) {
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
  });

  if (!session) {
    throw new NotFoundException("Session tidak ditemukan");
  }

  if (session.deviceId !== deviceId) {
    throw new ForbiddenException("Device tidak sesuai");
  }

  if (session.obsoleteAt < new Date()) {
    await prisma.session.delete({
      where: { id: sessionId },
    });
    throw new ForbiddenException("Session obsolete");
  }

  const newSession = await prisma.$transaction(async (tx) => {
    await tx.session.delete({
      where: { id: sessionId },
    });

    return await tx.session.create({
      data: {
        deviceId: deviceId,
        lastSeen: new Date(),
        expiredAt: new Date(Date.now() + env.SESSION_EXPIRY * 1000),
        obsoleteAt: new Date(Date.now() + env.SESSION_OBSOLETE * 1000),
        accountId: session.accountId,
        fcmToken: session.fcmToken,
      },
    });
  });

  return { sessionId: newSession.id };
}

export const authService = {
  login,
  refreshSession,
};
