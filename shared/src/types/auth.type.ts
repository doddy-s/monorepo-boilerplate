import z from "zod";

export const AccountTypeEnum = z.enum(["EMPLOYEE", "UNIT"]);
export type AccountTypeType = z.infer<typeof AccountTypeEnum>;

export const LoginMutationSchema = z.object({
  usernameOrEmail: z.string(),
  password: z.string(),
  accountType: AccountTypeEnum,
});
export type LoginMutationType = z.infer<typeof LoginMutationSchema>;

export const LoginFormSchema = LoginMutationSchema.partial();
export type LoginFormType = z.infer<typeof LoginFormSchema>;

export const PermissionMapSchema = z.object({
  create: z.boolean(),
  read: z.boolean(),
  update: z.boolean(),
  delete: z.boolean(),
  do: z.boolean(),
});
export type PermissionMapType = z.infer<typeof PermissionMapSchema>;

export const AuthInfoSchema = z.object({
  accountId: z.string(),
  username: z.string(),
  roles: z.array(z.string()),
  permissions: z.record(z.string(), PermissionMapSchema),
});
export type AuthInfoType = z.infer<typeof AuthInfoSchema>;
