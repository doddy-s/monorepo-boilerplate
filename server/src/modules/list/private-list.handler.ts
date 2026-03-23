import { factory } from "@/lib/hono-factory.lib";
import prisma from "@/lib/prisma.lib";
import { responseSuccess } from "@/utils/response.util";

export const readPermissionListHandler = factory.createHandlers(async (c) => {
  const permissions = await prisma.permission.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      isCrud: true,
    },
    orderBy: { name: "asc" },
  });

  const permissionList = permissions.map((p) => ({
    label: p.name,
    value: p.id,
    description: p.description,
    isCrud: p.isCrud,
  }));

  return responseSuccess(c, "Success", permissionList);
});
