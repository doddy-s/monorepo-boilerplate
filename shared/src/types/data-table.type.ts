import { z } from "zod";

const SortOrderEnum = z.enum(["asc", "desc"]);

export const FilterOperatorEnum = z.enum([
  "eq",
  "neq",
  "gt",
  "gte",
  "lt",
  "lte",
  "in",
  "notIn",
  "null",
  "notNull",
  "has",
  "between",
]);
export type FilterOperatorType = z.infer<typeof FilterOperatorEnum>;

export const SortQuerySchema = z.object({
  by: z.string(),
  order: SortOrderEnum,
});
export type SortQueryType = z.infer<typeof SortQuerySchema>;

export const FilterQuerySchema = z.object({
  field: z.string(),
  operator: FilterOperatorEnum,
  value: z.string(),
});
export type FilterQueryType = z.infer<typeof FilterQuerySchema>;

export const DataTableQuerySchema = z.object({
  page: z.number().optional().default(1),
  limit: z.number().optional().default(10),
  search: z.string().optional(),
  sortQueries: z.array(SortQuerySchema).optional(),
  filterQueries: z.array(FilterQuerySchema).optional(),
});
export type DataTableQueryType = z.infer<typeof DataTableQuerySchema>;

export const PaginationSchema = z.object({
  currentPage: z.number(),
  limit: z.number(),
  totalItems: z.number(),
  totalPages: z.number(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});
export type PaginationType = z.infer<typeof PaginationSchema>;

export const FilterOptionTypeEnum = z.enum([
  "select",
  "multi-select",
  "date",
  "radio",
  "checkbox",
  "text",
  "number",
]);
export type FilterOptionTypeType = z.infer<typeof FilterOptionTypeEnum>;

export const FilterOptionSchema = z.object({
  name: z.string(),
  label: z.string().optional(),
  type: FilterOptionTypeEnum.nullish(),
  items: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
    }),
  ),
  operator: FilterOperatorEnum,
});
export type FilterOptionType = z.infer<typeof FilterOptionSchema>;
