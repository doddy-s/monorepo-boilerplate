import { factory } from "@/lib/hono-factory.lib";
import { readPermissionListHandler } from "./private-list.handler";
import { readRoleListHandler } from "./public-list.handler";

export const publicListRoute = factory
  .createApp()
  .get("/role", ...readRoleListHandler);

export const privateListRoute = factory
  .createApp()
  .get("/role", ...readRoleListHandler)
  .get("/permission", ...readPermissionListHandler);
