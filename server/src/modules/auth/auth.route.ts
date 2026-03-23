import { factory } from "@/lib/hono-factory.lib";
import {
  readLoginHandler,
  readLogoutHandler,
  readRefreshSessionHandler,
  readWhoAmIHandler,
} from "./auth.handler";
import { authMiddleware } from "@/middlewares/auth.middleware";

export const authRoute = factory
  .createApp()
  .post("/login", ...readLoginHandler)
  .get("/refresh-session", ...readRefreshSessionHandler)
  .get("/logout", ...readLogoutHandler)
  .use(authMiddleware)
  .get("/whoami", ...readWhoAmIHandler);
