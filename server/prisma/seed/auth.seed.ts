import {
  PERMISSIONS_ARRAY,
  PERMISSIONS_METADATA,
  ROLES_ARRAY,
} from "@mono/shared/constants";
import { PrismaClient } from "prisma/generated/client";

export async function seedAuth(prisma: PrismaClient) {
  try {
    await prisma.$transaction(async (tx) => {
      console.log("Seeding permissions...");
      await tx.permission.createMany({
        data: PERMISSIONS_ARRAY.map((permission) => ({
          name: String(permission),
          description: String(PERMISSIONS_METADATA[permission].description),
          isCrud: Boolean(PERMISSIONS_METADATA[permission].isCrud),
        })),
        skipDuplicates: true,
      });
      console.log("Permissions seeded.");

      console.log("Seeding roles...");
      await tx.role.createMany({
        data: ROLES_ARRAY.map((role) => ({
          name: String(role),
          slug: String(role),
          isPredefined: true,
        })),
        skipDuplicates: true,
      });
      console.log("Roles seeded.");

      console.log("Give admin role all permissions...");
      const adminRole = await tx.role.findUnique({
        where: { slug: "admin" },
      });

      if (adminRole) {
        const permissions = await tx.permission.findMany();

        await tx.rolePermission.createMany({
          data: permissions.map((permission) => ({
            roleId: adminRole.id,
            permissionId: permission.id,
            create: true,
            read: true,
            update: true,
            delete: true,
            do: true,
          })),
          skipDuplicates: true,
        });

        await tx.rolePermission.updateMany({
          where: { roleId: adminRole.id },
          data: {
            create: true,
            read: true,
            update: true,
            delete: true,
            do: true,
          },
        });
      }
      console.log("Admin role permissions updated.");

      console.log("Checking for admin account...");
      const admin = await tx.account.findFirst({
        where: {
          accountRoles: {
            some: {
              role: {
                slug: "admin",
              },
            },
          },
        },
      });
      if (!admin) {
        console.log("Creating admin account...");
        await tx.account.create({
          data: {
            username: "admin",
            password: Bun.password.hashSync("admin123", {
              algorithm: "bcrypt",
            }),
            employee: {
              connectOrCreate: {
                where: {
                  name: "admin",
                },
                create: {
                  name: "admin",
                  fullName: "admin",
                },
              },
            },
            accountRoles: {
              create: {
                role: {
                  connect: {
                    slug: "admin",
                  },
                },
                assignedAt: new Date(),
              },
            },
          },
        });
        console.log("Admin account created.");
      } else {
        console.log("Admin account already exists.");
      }
    });
  } catch (error) {
    console.error(error);
  }
}
