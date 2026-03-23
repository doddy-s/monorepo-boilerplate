import z from "zod";

export const FileSchema = z.object({
  id: z.string(),
  url: z.string().nullish(),
  name: z.string(),
  path: z.string(),
  type: z.string().nullish(),
  size: z.number().nullish(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});
export type FileType = z.infer<typeof FileSchema>;
