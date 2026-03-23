import { env } from "./lib/env.lib";
import { authRoute } from "./modules/auth/auth.route";
import { factory } from "./lib/hono-factory.lib";
import { requestId } from "hono/request-id";
import { cors } from "hono/cors";
import { loggerMiddleware } from "./middlewares/logger.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";
import { employeeRoute } from "./modules/employee/employee.route";
import { roleRoute } from "./modules/role/role.route";
import { privateListRoute, publicListRoute } from "./modules/list/list.route";
import { authMiddleware } from "./middlewares/auth.middleware";

export const honoApp = factory
  .createApp()
  .use(
    cors({
      origin: env.SERVER_ALLOWED_ORIGINS,
      allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization", "Cookie"],
      credentials: true,
    }),
  )
  .use(requestId())
  .use(loggerMiddleware)
  .get("/health", (c) => c.text("ok"))
  .route("auth", authRoute)
  .route("public-list", publicListRoute)
  .use(authMiddleware)
  .route("private-list", privateListRoute)
  .route("employee", employeeRoute)
  .route("role", roleRoute)
  .onError(errorMiddleware);

export default {
  port: env.SERVER_PORT,
  host: env.SERVER_HOST,
  fetch: honoApp.fetch,
  idleTimeout: 60,
};

export type HonoAppType = typeof honoApp;
