import { BadRequestException } from "@/errors/HTTPExceptions/BadRequestException";
import { factory } from "@/lib/hono-factory.lib";
import { createValidator } from "@/utils/validation.util";
import { AuthInfoType, LoginMutationSchema } from "@mono/shared/types";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { validator } from "hono/validator";
import { authService } from "./auth.service";
import { responseSuccess } from "@/utils/response.util";
import prisma from "@/lib/prisma.lib";
import { env } from "@/lib/env.lib";

export const readLoginHandler = factory.createHandlers(
  validator("json", createValidator(LoginMutationSchema)),
  async (c) => {
    const body = c.req.valid("json");

    const deviceId = getCookie(c, "deviceId");
    if (!deviceId) {
      throw new BadRequestException("Device ID not found");
    }

    const loginResult = await authService.login({
      usernameOrEmail: body.usernameOrEmail,
      password: body.password,
      accountType: body.accountType,
      deviceId,
    });
    setCookie(c, "sessionId", loginResult.sessionId, {
      domain: env.COOKIE_DOMAIN,
      path: env.COOKIE_PATH,
      httpOnly: env.COOKIE_HTTP_ONLY,
      secure: env.COOKIE_SECURE,
      sameSite: env.COOKIE_SAME_SITE,
      maxAge: env.SESSION_OBSOLETE,
    });

    return responseSuccess(c, "Login berhasil", {});
  },
);

export const readWhoAmIHandler = factory.createHandlers(async (c) => {
  const session = c.get("session");

  const account = await prisma.account.findFirst({
    where: { id: session.accountId },
    select: {
      username: true,
    },
  });

  const responseData: AuthInfoType = {
    accountId: session.accountId,
    username: account?.username ?? "",
    roles: session.roles,
    permissions: session.permissions,
  };

  return responseSuccess(c, "You are", responseData);
});

export const readLogoutHandler = factory.createHandlers(async (c) => {
  const sessionId = getCookie(c, "sessionId");
  if (!sessionId) {
    throw new BadRequestException("Session ID not found");
  }

  await prisma.session.deleteMany({
    where: { id: sessionId },
  });

  deleteCookie(c, "sessionId", {
    domain: env.COOKIE_DOMAIN,
    path: env.COOKIE_PATH,
    httpOnly: env.COOKIE_HTTP_ONLY,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
  });

  return responseSuccess(c, "Logout berhasil", {});
});

export const readRefreshSessionHandler = factory.createHandlers(async (c) => {
  const sessionId = getCookie(c, "sessionId");
  if (!sessionId) {
    throw new BadRequestException("Session ID not found");
  }

  const session = await prisma.session.findFirst({
    where: { id: sessionId },
    include: { account: true },
  });
  if (!session) {
    throw new BadRequestException("Session not found");
  }

  const deviceId = getCookie(c, "deviceId");
  if (!deviceId) {
    throw new BadRequestException("Device ID not found");
  }

  const refreshSessionResult = await authService.refreshSession({
    sessionId,
    deviceId,
  });
  setCookie(c, "sessionId", refreshSessionResult.sessionId, {
    domain: env.COOKIE_DOMAIN,
    path: env.COOKIE_PATH,
    httpOnly: env.COOKIE_HTTP_ONLY,
    secure: env.COOKIE_SECURE,
    sameSite: env.COOKIE_SAME_SITE,
    maxAge: env.SESSION_OBSOLETE,
  });

  return responseSuccess(c, "Session refreshed", {});
});
