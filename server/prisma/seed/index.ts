import prisma from "@/lib/prisma.lib";
import { seedAuth } from "./auth.seed";

const isProduction = process.argv.includes("--production");

try {
  await seedAuth(prisma);
} catch (error) {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
}
