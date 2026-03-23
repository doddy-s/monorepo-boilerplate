import z from "zod";

export const SingleIdSchema = z.object({
  id: z.uuid(),
});
export type SingleIdType = z.infer<typeof SingleIdSchema>;

export const MultipleIdsSchema = z.object({
  ids: z.preprocess(
    (val) => (typeof val === "string" ? [val] : val),
    z.array(z.uuid()).min(1, "At least one ID must be provided"),
  ),
});
export type MultipleIdsType = z.infer<typeof MultipleIdsSchema>;
