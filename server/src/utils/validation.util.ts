import { ValidationException } from "@/errors/ValidationException";
import z from "zod";

/**
 * Validates a JSON object against a Zod schema.
 * @param json - The JSON object to validate
 * @param schema - The Zod schema to validate against
 * @returns The validated and parsed data with proper type inference
 */
export const validateSchema = <T extends z.ZodType<any, any, any>>(
  json: unknown,
  schema: T,
): z.infer<T> => {
  const result = schema.safeParse(json);
  if (!result.success) {
    throw new ValidationException(
      JSON.stringify(
        result.error.issues.map((issue) => ({
          path: issue.path,
          message: issue.message,
        })),
      ),
    );
  }

  return result.data;
};

/**
 * Creates a validator function for Hono that preserves Zod schema type inference.
 * This allows you to define schemas once and reuse them across endpoints.
 *
 * @param schema - The Zod schema to validate against
 * @returns A validator function compatible with Hono's validator middleware
 *
 * @example
 * ```ts
 * const paramValidator = createValidator(z.object({ id: z.string() }));
 *
 * export const get = factory.createHandlers(
 *   validator("param", paramValidator),
 *   async (c) => {
 *     const param = c.req.valid("param"); // Type: { id: string }
 *     return responseSuccess(c, "Success", param);
 *   },
 * );
 * ```
 */
export const createValidator = <T extends z.ZodType<any, any, any>>(
  schema: T,
) => {
  return (value: unknown) => validateSchema(value, schema);
};
