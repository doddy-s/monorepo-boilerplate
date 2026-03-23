import z from "zod";

const envSchema = z.object({
  // DB configuration
  DATABASE_URL: z.string().min(1),

  // Server configuration
  SERVER_HOST: z.string().default("127.0.0.1"),
  SERVER_PORT: z.coerce.number().default(8900),
  SERVER_ENVIRONMENT: z
    .enum(["development", "production", "staging"])
    .default("development"),
  SERVER_ALLOWED_ORIGINS: z
    .string()
    .default("*")
    .transform((val) => val.split(",").map((origin) => origin.trim())),
  CLIENT_URL: z.string().default(""),

  // Cookie configuration
  COOKIE_DOMAIN: z.string().default(""),
  COOKIE_PATH: z.string().default("/"),
  COOKIE_HTTP_ONLY: z.coerce.boolean().default(false),
  COOKIE_SECURE: z.coerce.boolean().default(false),
  COOKIE_SAME_SITE: z.enum(["strict", "lax", "none"]).default("lax"),

  // Session
  SESSION_EXPIRY: z.coerce.number().default(15 * 60),
  SESSION_OBSOLETE: z.coerce.number().default(10080 * 60),

  // Redis configuration
  REDIS_URL: z.string().optional(),

  // Notification
  NOTIFICATION_CRON: z.string().min(1),

  // S3 Configuration
  S3_ENDPOINT: z.string().min(1),
  S3_ACCESS_KEY: z.string().min(1),
  S3_SECRET_KEY: z.string().min(1),
  S3_BUCKET: z.string().min(1),
  S3_REGION: z.string().min(1),

  // Firebase Configuration
  FIREBASE_PROJECT_ID: z.string().min(1),
  FIREBASE_PRIVATE_KEY: z.string().min(1),
  FIREBASE_CLIENT_EMAIL: z.email(),

  // PDF Service Configuration
  PDF_SERVICE_URL: z.url(),
  PDF_SERVICE_API_KEY: z.string(),

  GOOGLE_SA_BASE64: z.string().min(1),
});

const envParsed = envSchema.safeParse(Bun.env);

if (!envParsed.success) {
  console.error(
    "❌ Invalid environment variables:",
    z.treeifyError(envParsed.error),
  );
  process.exit(1);
}

export const env = envParsed.data;
