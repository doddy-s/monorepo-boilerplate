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
  EmployeeDetailType,
  EmployeeMutationSchema,
  EmployeeRowType,
  MultipleIdsSchema,
  SingleIdSchema,
} from "@mono/shared/types";
import { validator } from "hono/validator";

export const readEmployeeDataTableHandler = factory.createHandlers(
  validator("json", createValidator(DataTableQuerySchema)),
  async (c) => {
    const body = c.req.valid("json");

    const orderBy = buildOrderBy({
      sortQueries: body.sortQueries,
      sortableFields: ["name", "fullName"],
    });

    const searches = buildSearch({
      searchTerm: body.search,
      searchableFields: ["name", "fullName"],
    });

    const where = buildWhere({
      filterQueries: body.filterQueries,
      filterableFields: [
        "name",
        "createdAt",
        "account.accountRoles.some.roleId",
      ],
    });

    const findManyEmployee = prisma.employee.findMany({
      skip: (body.page - 1) * body.limit,
      take: body.limit,
      orderBy: [...orderBy, { createdAt: "desc" }],
      where: {
        ...where,
        OR: searches,
      },
      include: {
        account: {
          include: {
            accountRoles: {
              include: { role: true },
            },
            sessions: {
              orderBy: { lastSeen: "desc" },
              take: 1,
            },
          },
        },
      },
    });

    const countEmployee = prisma.employee.count({
      where: {
        ...where,
        OR: searches,
      },
    });

    const filterOptionsPromise = createFilterOptionArray([
      createFilterOption({
        name: "name",
        label: "Nama",
        query: prisma.employee.findMany({
          select: { id: true, name: true },
        }),
        valueKey: "id",
        labelKey: "name",
        operator: "eq",
        type: "select",
      }),
      createFilterOption({
        name: "account.accountRoles.some.roleId",
        label: "Role",
        query: prisma.role.findMany({
          select: { id: true, name: true },
          where: { deletedAt: null },
          orderBy: { name: "asc" },
        }),
        valueKey: "id",
        labelKey: "name",
        operator: "in",
        type: "multi-select",
      }),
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

    const [employees, total, filterOptions] = await Promise.all([
      findManyEmployee,
      countEmployee,
      filterOptionsPromise,
    ]);

    const pagination = buildDataTable<EmployeeRowType>({
      data: employees.map((e) => ({
        id: e.id,
        name: e.name,
        fullName: e.fullName,
        roleNames: e.account.accountRoles.map((ar) => ar.role.name),
        lastSeen: e.account.sessions[0]?.lastSeen ?? null,
        deleted: !!e.deletedAt,
      })),
      totalItems: total,
      currentPage: body.page,
      limit: body.limit,
      filterOptions,
    });

    return responseSuccess(c, "Employee data", pagination);
  },
);

export const createEmployeeHandler = factory.createHandlers(
  validator("json", createValidator(EmployeeMutationSchema)),
  async (c) => {
    const body = c.req.valid("json");

    const employee = await prisma.employee.create({
      data: {
        name: body.name,
        fullName: body.fullName || body.name,
        phoneNumber: body.phoneNumber || null,
        account: {
          create: {
            username: body.name,
            email: body.email || null,
            password: await Bun.password.hash(body.password || "password", {
              algorithm: "bcrypt",
            }),
            accountRoles: {
              create: body.roleIds.map((roleId) => ({
                role: {
                  connect: {
                    id: roleId,
                  },
                },
                assignedAt: new Date(),
              })),
            },
          },
        },
      },
    });

    return responseSuccess(c, "Employee created", employee);
  },
);

export const updateEmployeeHandler = factory.createHandlers(
  validator("json", createValidator(EmployeeMutationSchema)),
  async (c) => {
    const body = c.req.valid("json");

    const existingEmployee = await prisma.employee.findUnique({
      where: { id: body.id },
    });

    if (!existingEmployee) {
      throw new NotFoundException("Employee not found");
    }

    if (existingEmployee.deletedAt && body.deleted) {
      throw new BadRequestException("Can't update a deleted employee");
    }

    const employee = await prisma.employee.update({
      where: { id: body.id },
      data: {
        name: body.name,
        fullName: body.fullName || body.name,
        phoneNumber: body.phoneNumber || null,
        deletedAt: !body.deleted ? null : new Date(),
        account: {
          update: {
            username: body.name,
            email: body.email || null,
            password: body.password
              ? await Bun.password.hash(body.password, {
                  algorithm: "bcrypt",
                })
              : undefined,
            accountRoles: {
              deleteMany: {},
              create: body.roleIds.map((roleId) => ({
                role: {
                  connect: {
                    id: roleId,
                  },
                },
                assignedAt: new Date(),
              })),
            },
          },
        },
      },
    });

    return responseSuccess(c, "Employee updated", employee);
  },
);

export const deleteEmployeeHandler = factory.createHandlers(
  validator("query", createValidator(MultipleIdsSchema)),
  async (c) => {
    const query = c.req.valid("query");

    const employee = await prisma.employee.updateMany({
      where: { id: { in: query.ids } },
      data: {
        deletedAt: new Date(),
      },
    });

    return responseSuccess(c, "Employee deleted", employee);
  },
);

export const readEmployeeDetailHandler = factory.createHandlers(
  validator("query", createValidator(SingleIdSchema)),
  async (c) => {
    const query = c.req.valid("query");

    const employee = await prisma.employee.findUnique({
      where: { id: query.id },
      include: {
        account: {
          include: {
            accountRoles: {
              include: {
                role: true,
              },
            },
          },
        },
      },
    });

    if (!employee) {
      throw new NotFoundException("Employee not found");
    }

    const employeeDetail: EmployeeDetailType = {
      id: employee.id,
      name: employee.name,
      fullName: employee.fullName,
      deletedAt: employee.deletedAt,
      roleIds: employee.account.accountRoles.map((role) => role.role.id),
      roleNames: employee.account.accountRoles.map((role) => role.role.name),
      unitTypeIds: [],
      email: employee.account.email,
      phoneNumber: employee.phoneNumber,
    };

    return responseSuccess(c, "Employee detail", employeeDetail);
  },
);
