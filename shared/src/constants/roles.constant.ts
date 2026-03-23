export const ROLES_ARRAY = ["admin", "finance"] as const;
export type ROLES = (typeof ROLES_ARRAY)[number];
