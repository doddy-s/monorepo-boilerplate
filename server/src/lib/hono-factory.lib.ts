import { PermissionMapType } from "@mono/shared/types";
import { createFactory } from "hono/factory";
import pino from "pino";

type Session = {
  id: string;
  accountId: string;
  username: string;
  roles: string[];
  permissions: Record<string, PermissionMapType>;
};

type ContextVariables = {
  session: Session;
  logger: pino.Logger;
};

export const factory = createFactory<{
  Variables: ContextVariables;
}>();
