import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "./env.lib";
import { pinoClient } from "./pino.lib";
import { PrismaClient } from "prisma/generated/client";

const adapter = new PrismaPg({
  connectionString: env.DATABASE_URL,
});
const prisma: PrismaClient = new PrismaClient({ adapter });

pinoClient.info(
  {
    DATABASE_URL: env.DATABASE_URL.replace(
      /:\/\/.*:.*@/,
      "://<hidden>:<hidden>@",
    ),
  },
  "DB Connected",
);

export default prisma;
