import { factory } from "@/lib/hono-factory.lib";
import prisma from "@/lib/prisma.lib";
import { responseSuccess } from "@/utils/response.util";

export const readRoleListHandler = factory.createHandlers(async (c) => {
  const roles = await prisma.role.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      name: true,
      slug: true,
    },
  });

  const roleList = roles.map((role) => ({
    label: role.name,
    value: role.id,
    slug: role.slug,
  }));

  return responseSuccess(c, "Success", roleList);
});
