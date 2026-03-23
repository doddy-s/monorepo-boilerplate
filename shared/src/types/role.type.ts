import { z } from "zod";

export const RolePermissionInputSchema = z.object({
  permissionId: z.string(),
  permissionName: z.string().optional(),
  permissionDescription: z.string().optional(),
  permissionIsCrud: z.boolean(),
  create: z.boolean(),
  read: z.boolean(),
  update: z.boolean(),
  delete: z.boolean(),
  do: z.boolean(),
});
export type RolePermissionInputType = z.infer<typeof RolePermissionInputSchema>;

export const RoleRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullish(),
  createdBy: z.string(),
});
export type RoleRowType = z.infer<typeof RoleRowSchema>;

export const RoleMutationSchema = z.object({
  id: z.string().optional(),
  name: z.string({ error: "Nama wajib diisi" }),
  slug: z.string({ error: "Slug wajib diisi" }),
  description: z.string().optional(),
  isPredefined: z.boolean().optional(),
  permissions: z.array(RolePermissionInputSchema),
});
export type RoleMutationType = z.infer<typeof RoleMutationSchema>;

export type RoleFormType = {
  id?: string;
  name: string;
  slug: string;
  description?: string;
  isPredefined?: boolean;
  permissions: RolePermissionInputType[];
};

export const RoleDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullish(),
  isPredefined: z.boolean(),
  deletedAt: z.coerce.date().nullish(),
  permissions: z.array(RolePermissionInputSchema),
});
export type RoleDetailType = z.infer<typeof RoleDetailSchema>;
