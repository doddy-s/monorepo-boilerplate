import { ForbiddenException } from "@/errors/HTTPExceptions/ForbiddenException";
import { PermissionMapType } from "@mono/shared/types";
import { UnauthorizedException } from "@/errors/HTTPExceptions/UnauthorizedException";
import { factory } from "@/lib/hono-factory.lib";
import prisma from "@/lib/prisma.lib";
import { PERMISSIONS } from "@mono/shared/constants";
import { MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";

export const authMiddleware = factory.createMiddleware(async (c, next) => {
  const sessionId = getCookie(c, "sessionId");
  if (!sessionId) {
    throw new UnauthorizedException("sessionId not found in cookies");
  }

  const session = await prisma.session.findFirst({
    where: { id: sessionId, account: { deletedAt: null } },
    select: {
      id: true,
      expiredAt: true,
      account: {
        select: {
          id: true,
          username: true,
          accountRoles: {
            select: {
              role: {
                select: {
                  slug: true,
                  rolePermissions: {
                    select: {
                      create: true,
                      read: true,
                      update: true,
                      delete: true,
                      do: true,
                      permission: {
                        select: {
                          name: true,
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!session) {
    throw new UnauthorizedException();
  }

  if (session.expiredAt < new Date()) {
    throw new UnauthorizedException();
  }

  const permissions: Record<string, PermissionMapType> = {};

  for (const { role } of session.account.accountRoles) {
    for (const rolePermission of role.rolePermissions) {
      const permName = rolePermission.permission.name;

      if (!permissions[permName]) {
        permissions[permName] = {
          create: false,
          read: false,
          update: false,
          delete: false,
          do: false,
        };
      }

      // Merge with OR: if any role grants the action, the user has it
      permissions[permName].create =
        permissions[permName].create || rolePermission.create;
      permissions[permName].read =
        permissions[permName].read || rolePermission.read;
      permissions[permName].update =
        permissions[permName].update || rolePermission.update;
      permissions[permName].delete =
        permissions[permName].delete || rolePermission.delete;
      permissions[permName].do = permissions[permName].do || rolePermission.do;
    }
  }

  c.set("session", {
    id: session.id,
    accountId: session.account.id,
    username: session.account.username,
    roles: session.account.accountRoles.map((ar) => ar.role.slug),
    permissions,
  });

  await next();
});

type Action = "create" | "read" | "update" | "delete" | "do";
export const user = {
  can: (action: Action, module: PERMISSIONS): MiddlewareHandler => {
    return factory.createMiddleware(async (c, next) => {
      const session = c.get("session");

      const hasPermission = session?.permissions?.[module]?.[action];

      if (!hasPermission) {
        throw new ForbiddenException(
          `User not allowed to access ${c.req.path}. Needs ${module}.${action}.`,
        );
      }

      await next();
    });
  },
};
