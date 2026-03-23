import { z } from "zod";
import { FileSchema } from "./file.type";

export const EmployeeRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  fullName: z.string().nullish(),
  roleNames: z.array(z.string()),
  lastSeen: z.coerce.date().nullish(),
  deleted: z.boolean().default(false),
});
export type EmployeeRowType = z.infer<typeof EmployeeRowSchema>;

export const EmployeeMutationSchema = z.object({
  id: z.string().optional(),
  name: z.string({ error: "Nama wajib diisi" }),
  fullName: z.string({ error: "Nama lengkap wajib diisi" }),
  email: z.string().optional(),
  phoneNumber: z.string().optional(),
  password: z.string().optional(),
  roleIds: z.array(z.string()),
  deleted: z.boolean({ error: "Status hapus wajib diisi" }),
});
export type EmployeeMutationType = z.infer<typeof EmployeeMutationSchema>;

export const EmployeeFormSchema = EmployeeMutationSchema.partial();
export type EmployeeFormType = z.infer<typeof EmployeeFormSchema>;

export const EmployeeDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  fullName: z.string().nullish(),
  phoneNumber: z.string().nullish(),
  email: z.string().nullish(),
  roleIds: z.array(z.string()),
  roleNames: z.array(z.string()),
  deletedAt: z.coerce.date().nullish(),
  signatureFile: FileSchema.nullish(),
  profilePhotoFile: FileSchema.nullish(),
  lastSeen: z.coerce.date().nullish(),
  unitTypeIds: z.array(z.uuid()),
});
export type EmployeeDetailType = z.infer<typeof EmployeeDetailSchema>;
