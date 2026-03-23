import { FilterOptionType } from "./data-table.type";

export type DataTableType<TEntity extends object> = {
  /** Array of items in the current page */
  items: TEntity[];
  /** Pagination metadata */
  pagination: {
    currentPage: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };

  filterOptions?: Array<FilterOptionType>;
};
