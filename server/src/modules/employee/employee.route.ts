import { factory } from "@/lib/hono-factory.lib";
import {
  createEmployeeHandler,
  deleteEmployeeHandler,
  readEmployeeDataTableHandler,
  readEmployeeDetailHandler,
  updateEmployeeHandler,
} from "./employee.handler";

export const employeeRoute = factory
  .createApp()
  .get("/", ...readEmployeeDetailHandler)
  .post("/data-table", ...readEmployeeDataTableHandler)
  .post("/", ...createEmployeeHandler)
  .put("/", ...updateEmployeeHandler)
  .delete("/", ...deleteEmployeeHandler);
