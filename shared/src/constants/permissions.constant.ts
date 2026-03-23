export const PERMISSIONS_ARRAY = ["dashboard", "employee", "role"] as const;
export type PERMISSIONS = (typeof PERMISSIONS_ARRAY)[number];

export const PERMISSIONS_METADATA: Record<
  PERMISSIONS,
  { isCrud: boolean; description: string }
> = {
  dashboard: { isCrud: false, description: "Dashboard" },
  employee: { isCrud: true, description: "Tabel Karyawan" },
  role: { isCrud: true, description: "Tabel Role" },
};
