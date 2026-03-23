import { BadRequestException } from "@/errors/HTTPExceptions/BadRequestException";
import { NotFoundException } from "@/errors/HTTPExceptions/NotFoundException";
import { factory } from "@/lib/hono-factory.lib";
import prisma from "@/lib/prisma.lib";
import {
  buildDataTable,
  buildOrderBy,
  buildSearch,
  buildWhere,
  createFilterOption,
  createFilterOptionArray,
} from "@/utils/data-table.util";
import { responseSuccess } from "@/utils/response.util";
import { createValidator } from "@/utils/validation.util";
import {
  DataTableQuerySchema,
  RoleDetailType,
  RoleMutationSchema,
  RoleRowType,
  MultipleIdsSchema,
  SingleIdSchema,
} from "@mono/shared/types";
import { validator } from "hono/validator";

export const readRoleDataTableHandler = factory.createHandlers(
  validator("json", createValidator(DataTableQuerySchema)),
  async (c) => {
    const body = c.req.valid("json");

    const orderBy = buildOrderBy({
      sortQueries: body.sortQueries,
      sortableFields: ["name"],
    });

    const searches = buildSearch({
      searchTerm: body.search,
      searchableFields: ["name", "description"],
    });

    const where = buildWhere({
      filterQueries: body.filterQueries,
      filterableFields: ["isPredefined", "createdAt"],
    });

    const findManyRole = prisma.role.findMany({
      skip: (body.page - 1) * body.limit,
      take: body.limit,
      orderBy: [...orderBy, { createdAt: "desc" }],
      where: {
        ...where,
        deletedAt: null,
        OR: searches,
      },
    });

    const countRole = prisma.role.count({
      where: {
        ...where,
        deletedAt: null,
        OR: searches,
      },
    });

    const filterOptionsPromise = createFilterOptionArray([
      createFilterOption({
        name: "_createdAt",
        label: "Dibuat Setelah",
        items: [],
        operator: "gte",
        type: "date",
      }),
      createFilterOption({
        name: "__createdAt",
        label: "Dibuat Sebelum",
        items: [],
        operator: "lte",
        type: "date",
      }),
    ]);

    const [roles, total, filterOptions] = await Promise.all([
      findManyRole,
      countRole,
      filterOptionsPromise,
    ]);

    const pagination = buildDataTable<RoleRowType>({
      data: roles.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        createdBy: r.isPredefined ? "Sistem" : "Custom",
      })),
      totalItems: total,
      currentPage: body.page,
      limit: body.limit,
      filterOptions,
    });

    return responseSuccess(c, "Data role", pagination);
  },
);

export const readRoleDetailHandler = factory.createHandlers(
  validator("query", createValidator(SingleIdSchema)),
  async (c) => {
    const query = c.req.valid("query");

    const role = await prisma.role.findUnique({
      where: { id: query.id },
      include: {
        rolePermissions: {
          include: {
            permission: true,
          },
        },
      },
    });

    if (!role) {
      throw new NotFoundException("Role tidak ditemukan");
    }

    const roleDetail: RoleDetailType = {
      id: role.id,
      name: role.name,
      slug: role.slug,
      description: role.description,
      isPredefined: role.isPredefined,
      deletedAt: role.deletedAt,
      permissions: role.rolePermissions.map((rp) => ({
        permissionId: rp.permissionId,
        permissionName: rp.permission.name,
        permissionDescription: rp.permission.description,
        permissionIsCrud: rp.permission.isCrud,
        create: rp.create,
        read: rp.read,
        update: rp.update,
        delete: rp.delete,
        do: rp.do,
      })),
    };

    return responseSuccess(c, "Detail role", roleDetail);
  },
);

export const createRoleHandler = factory.createHandlers(
  validator("json", createValidator(RoleMutationSchema)),
  async (c) => {
    const body = c.req.valid("json");

    const existingRole = await prisma.role.findFirst({
      where: {
        OR: [{ slug: body.slug }, { name: body.name }],
      },
    });

    if (existingRole && existingRole.deletedAt) {
      await prisma.role.update({
        where: { id: existingRole.id },
        data: { deletedAt: null },
      });

      return responseSuccess(c, "Role berhasil dipulihkan", existingRole);
    }

    if (existingRole) {
      throw new BadRequestException(
        "Role dengan nama atau slug tersebut sudah ada",
      );
    }

    const role = await prisma.role.create({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        isPredefined: false,
        rolePermissions: {
          create: body.permissions.map((p) => ({
            permissionId: p.permissionId,
            create: p.create,
            read: p.read,
            update: p.update,
            delete: p.delete,
            do: p.do,
          })),
        },
      },
    });

    return responseSuccess(c, "Role berhasil dibuat", role);
  },
);

export const updateRoleHandler = factory.createHandlers(
  validator("json", createValidator(RoleMutationSchema)),
  async (c) => {
    const body = c.req.valid("json");

    if (!body.id) {
      throw new BadRequestException("ID role wajib diisi");
    }

    const existingRole = await prisma.role.findUnique({
      where: { id: body.id },
    });

    if (!existingRole) {
      throw new NotFoundException("Role tidak ditemukan");
    }

    if (existingRole.deletedAt) {
      throw new BadRequestException(
        "Tidak dapat mengubah role yang sudah dihapus",
      );
    }

    // Check for duplicate name/slug excluding current role
    const duplicateRole = await prisma.role.findFirst({
      where: {
        OR: [{ slug: body.slug }, { name: body.name }],
        NOT: { id: body.id },
        deletedAt: null,
      },
    });

    if (duplicateRole) {
      throw new BadRequestException(
        "Role dengan nama atau slug tersebut sudah ada",
      );
    }

    const role = await prisma.role.update({
      where: { id: body.id },
      data: {
        name: existingRole.isPredefined ? undefined : body.name,
        slug: existingRole.isPredefined ? undefined : body.slug,
        description: body.description,
        rolePermissions: {
          deleteMany: {},
          create: body.permissions.map((p) => ({
            permissionId: p.permissionId,
            create: p.create,
            read: p.read,
            update: p.update,
            delete: p.delete,
            do: p.do,
          })),
        },
      },
    });

    return responseSuccess(c, "Role berhasil diperbarui", role);
  },
);

export const deleteRoleHandler = factory.createHandlers(
  validator("query", createValidator(MultipleIdsSchema)),
  async (c) => {
    const query = c.req.valid("query");

    const predefinedRoles = await prisma.role.findMany({
      where: { isPredefined: true },
      select: { id: true },
    });

    if (predefinedRoles.some((r) => query.ids.includes(r.id))) {
      throw new BadRequestException("Tidak dapat menghapus role oleh sistem");
    }

    // Check if any of the roles are used by accounts
    const usedRoles = await prisma.accountRole.findMany({
      where: { roleId: { in: query.ids } },
      select: { roleId: true },
    });

    if (usedRoles.length > 0) {
      throw new BadRequestException(
        "Beberapa role masih digunakan oleh akun, tidak dapat dihapus",
      );
    }

    const result = await prisma.role.updateMany({
      where: { id: { in: query.ids } },
      data: {
        deletedAt: new Date(),
      },
    });

    return responseSuccess(c, "Role berhasil dihapus", result);
  },
);
