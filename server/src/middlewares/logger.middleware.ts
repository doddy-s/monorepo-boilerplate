import { factory } from "@/lib/hono-factory.lib";
import { pinoClient } from "@/lib/pino.lib";

export const loggerMiddleware = factory.createMiddleware(async (c, next) => {
  const requestId = c.get("requestId");

  const logger = pinoClient.child({
    requestId,
    method: c.req.method,
    path: c.req.path,
  });

  c.set("logger", logger);

  const startTime = Date.now();

  await next();

  const session = c.get("session");
  const duration = Date.now() - startTime;

  logger.info(
    { duration, requestedBy: session?.username || "anonymous" },
    "Request completed",
  );
});
