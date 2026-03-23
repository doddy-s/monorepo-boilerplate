import { factory } from "@/lib/hono-factory.lib";
import {
  createRoleHandler,
  deleteRoleHandler,
  readRoleDataTableHandler,
  readRoleDetailHandler,
  updateRoleHandler,
} from "./role.handler";

export const roleRoute = factory
  .createApp()
  .get("/", ...readRoleDetailHandler)
  .post("/data-table", ...readRoleDataTableHandler)
  .post("/", ...createRoleHandler)
  .put("/", ...updateRoleHandler)
  .delete("/", ...deleteRoleHandler);
