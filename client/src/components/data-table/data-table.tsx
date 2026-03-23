import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { PERMISSIONS } from '@mono/shared/constants'
import type {
  DataTableQueryType,
  FilterOptionType,
  PaginationType,
} from '@mono/shared/types'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import type { ColumnDef, RowSelectionState } from '@tanstack/react-table'
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  MoreHorizontalIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
} from 'lucide-react'
import React from 'react'
import { z, type ZodObject } from 'zod'
import { PermissionWrapper } from '../first-party-ui/permission-wrapper'
import { createSelectionColumn } from './column-factory'
import { DataTableFilter } from './data-table-filter'
import { useDataTableSort } from './data-table-sort'

/**
 * Props for the table row selection functionality.
 */
export interface TableSelectionProps<TRow> {
  selectedIds: Array<string | number>
  onSelectionChange?: (ids: Array<string | number>) => void
  getRowId: (row: TRow) => string | number
}

export interface DataTableProps<
  TData,
  TValue = any,
  TSchema extends ZodObject<any> = any,
> {
  /** Column definitions for @tanstack/react-table */
  columns: Array<ColumnDef<TData, TValue>>
  /** Data rows */
  data?: Array<any>
  /** Zod schema for data validationß */
  zodSchema: TSchema
  /** Current data table query state (page, limit, search, sort, filter) */
  dataTableQuery: DataTableQueryType
  /** Search input placeholder */
  searchPlaceholder?: string
  /** Row selection config */
  selectionColumn?: TableSelectionProps<TData>
  /** Show search input */
  hasSearchInput?: boolean
  /** Filter options from server */
  filterOptions?: FilterOptionType[]
  /** Show or hide entire footer */
  hasFooter?: boolean
  /** Pagination metadata from server */
  pagination?: PaginationType
  /** Loading state */
  isLoading?: boolean
  /** Callback when search changes */
  onSearchChange?: (search: string) => void
  /** Action buttons slot rendered above the table */
  actionButtons?: React.ReactNode
  /** Callback when the Create button is clicked */
  onCreateButtonClick?: () => void
  /** Callback when the Delete button is clicked; receives the currently selected IDs */
  onDeleteButtonClick?: (ids: Array<string | number>) => void
  /** Label for the Create button (default: "Buat") */
  createButtonLabel?: string
  /** Label for the Delete button (default: "Hapus") */
  deleteButtonLabel?: string
  /** Permission string */
  permission?: PERMISSIONS
}

/**
 * A simple, back-to-basics DataTable component.
 * Search, sort, filter, paginate. That's it.
 */
export function DataTable<TData, TValue = any>({
  columns,
  data: rawData = [],
  zodSchema,
  dataTableQuery: initialDataTableQuery,
  searchPlaceholder = 'Cari data...',
  selectionColumn,
  hasSearchInput = true,
  filterOptions,
  hasFooter = true,
  pagination = {
    currentPage: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  },
  onSearchChange,
  isLoading = false,
  actionButtons,
  onCreateButtonClick,
  onDeleteButtonClick,
  createButtonLabel = 'Buat',
  deleteButtonLabel = 'Hapus',
  permission,
}: DataTableProps<TData, TValue>) {
  // ── Parse rawData ──────────────────────────────────────────────
  const data = React.useMemo(() => {
    const safeParseResult = z.array(zodSchema).safeParse(rawData)
    if (!safeParseResult.success) {
      console.error(safeParseResult.error)
      return []
    }
    return safeParseResult.data
  }, [rawData, zodSchema])

  // ── Query state ──────────────────────────────────────────────
  const [dataTableQueryState, setDataTableQueryState] =
    React.useState<DataTableQueryType>(initialDataTableQuery)

  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const navigate = useNavigate()

  React.useEffect(() => {
    navigate({
      to: pathname,
      search: dataTableQueryState as any,
      replace: true,
      resetScroll: false,
    })
  }, [dataTableQueryState, navigate, pathname])

  // ── Search ───────────────────────────────────────────────────
  const [searchInputValue, setSearchInputValue] = React.useState(
    initialDataTableQuery?.search ?? '',
  )
  const searchTimeoutRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    setSearchInputValue(value)
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }
    searchTimeoutRef.current = window.setTimeout(() => {
      onSearchChange?.(value)
      setDataTableQueryState((prev) => ({ ...prev, search: value, page: 1 }))
      searchTimeoutRef.current = null
    }, 500)
  }

  // ── Sort ─────────────────────────────────────────────────────
  const { sorting, setSorting } = useDataTableSort(
    initialDataTableQuery,
    setDataTableQueryState,
  )

  // ── Row selection ────────────────────────────────────────────
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})

  const handleRowSelectionChange = React.useCallback(
    (updater: any) => {
      const newSelection =
        typeof updater === 'function' ? updater(rowSelection) : updater
      setRowSelection(newSelection)

      if (selectionColumn?.onSelectionChange) {
        const selectedIds = Object.entries(newSelection)
          .filter(([, selected]) => selected)
          .map(([id]) => {
            const numId = Number(id)
            return Number.isNaN(numId) ? id : numId
          })
        selectionColumn.onSelectionChange(selectedIds)
      }
    },
    [rowSelection, selectionColumn],
  )

  React.useEffect(() => {
    if (!selectionColumn) return
    const map: RowSelectionState = {}
    for (const id of selectionColumn.selectedIds) {
      map[String(id)] = true
    }
    setRowSelection(map)
  }, [selectionColumn?.selectedIds, selectionColumn])

  const selectedCount = Object.values(rowSelection).filter(Boolean).length

  // ── Table config ─────────────────────────────────────────────
  const finalColumns = React.useMemo(() => {
    if (selectionColumn) {
      return [createSelectionColumn<TData>(), ...columns]
    }
    return columns
  }, [columns, selectionColumn])

  const table = useReactTable({
    data: data,
    columns: finalColumns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: handleRowSelectionChange,
    state: {
      sorting: sorting || [],
      rowSelection,
    },
    manualSorting: true,
    manualPagination: true,
    enableRowSelection: !!selectionColumn,
    getRowId: selectionColumn
      ? (row) => String(selectionColumn.getRowId(row))
      : undefined,
  })

  // ── Pagination ───────────────────────────────────────────────
  const [pageInput, setPageInput] = React.useState(
    String(pagination.currentPage),
  )

  React.useEffect(() => {
    setPageInput(String(pagination.currentPage))
  }, [pagination.currentPage])

  const onPageChange = (page: number) => {
    setDataTableQueryState((prev) => ({ ...prev, page }))
  }

  const commitPageInput = (value: string) => {
    const parsed = parseInt(value, 10)
    if (Number.isNaN(parsed)) {
      setPageInput(String(pagination.currentPage))
      return
    }
    const newPage = Math.min(Math.max(1, parsed), pagination.totalPages || 1)
    if (newPage !== pagination.currentPage) onPageChange(newPage)
    setPageInput(String(newPage))
  }

  const startItem =
    pagination.totalItems > 0
      ? (pagination.currentPage - 1) * pagination.limit + 1
      : 0
  const endItem = Math.min(
    pagination.currentPage * pagination.limit,
    pagination.totalItems,
  )

  const skeletonRows = Math.min(Math.max(1, pagination.limit || 5), 10)

  // ── Render ───────────────────────────────────────────────────
  return (
    <PermissionWrapper permission={permission} action="read">
      <div className="space-y-4 flex-1">
        {/* Toolbar */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            {/* Search */}
            {hasSearchInput && (
              <div className="relative w-full sm:flex-1 sm:max-w-sm">
                <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={searchPlaceholder}
                  value={searchInputValue}
                  onChange={handleInputChange}
                  className="pl-9 h-9"
                />
              </div>
            )}

            <div className="flex items-center gap-2">
              {/* Limit selector */}
              <Select
                value={String(pagination.limit)}
                onValueChange={(value) => {
                  setDataTableQueryState((prev) => ({
                    ...prev,
                    limit: Number(value),
                    page: 1,
                  }))
                }}
              >
                <SelectTrigger className="w-28">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent side="top">
                  <SelectItem value="10">10 baris</SelectItem>
                  <SelectItem value="25">25 baris</SelectItem>
                  <SelectItem value="50">50 baris</SelectItem>
                  <SelectItem value="100">100 baris</SelectItem>
                </SelectContent>
              </Select>

              {/* Filter */}
              {filterOptions && (
                <DataTableFilter
                  filterOptions={filterOptions}
                  dataTableQueryState={dataTableQueryState}
                  setDataTableQueryState={setDataTableQueryState}
                />
              )}
            </div>
          </div>

          {/* Create / Delete buttons + action buttons slot */}
          {(onCreateButtonClick || onDeleteButtonClick || actionButtons) && (
            <div className="flex flex-wrap items-center gap-2">
              <PermissionWrapper permission={permission} action="create">
                {onCreateButtonClick && (
                  <Button
                    size="sm"
                    onClick={onCreateButtonClick}
                    className="gap-1.5"
                  >
                    <PlusIcon className="h-4 w-4" />
                    {createButtonLabel}
                  </Button>
                )}
              </PermissionWrapper>
              <PermissionWrapper permission={permission} action="delete">
                {onDeleteButtonClick && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      const ids = Object.entries(rowSelection)
                        .filter(([, selected]) => selected)
                        .map(([id]) => {
                          const numId = Number(id)
                          return Number.isNaN(numId) ? id : numId
                        })
                      onDeleteButtonClick(ids)
                    }}
                    disabled={!!selectionColumn && selectedCount === 0}
                    className="gap-1.5"
                  >
                    <Trash2Icon className="h-4 w-4" />
                    {selectedCount > 0 && `(${selectedCount}) `}
                    {deleteButtonLabel}
                  </Button>
                )}
              </PermissionWrapper>
              {actionButtons}
            </div>
          )}
        </div>

        {/* Table */}
        <div className="rounded-lg border overflow-hidden bg-card shadow-md">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="bg-accent hover:bg-accent"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        className="font-semibold text-foreground"
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: skeletonRows }).map((_, rowIndex) => (
                    <TableRow key={`skeleton-${rowIndex}`}>
                      {table.getVisibleLeafColumns().map((col, colIndex) => (
                        <TableCell
                          key={`skeleton-${rowIndex}-${col.id}`}
                          className="py-3"
                        >
                          <Skeleton
                            className={cn(
                              'h-5',
                              colIndex % 3 === 0
                                ? 'w-full'
                                : colIndex % 3 === 1
                                  ? 'w-4/5'
                                  : 'w-3/5',
                            )}
                            style={{
                              animationDelay: `${rowIndex * 50 + colIndex * 20}ms`,
                            }}
                          />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && 'selected'}
                      className={cn(
                        'transition-colors',
                        row.getIsSelected() && 'bg-primary/5',
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id} className="py-3">
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={finalColumns.length}
                      className="h-32 text-center"
                    >
                      <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <MoreHorizontalIcon className="h-5 w-5" />
                        <p className="text-sm font-medium">Tidak ada data</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Footer / Pagination */}
        {hasFooter && (
          <div className="flex flex-col gap-3 sm:flex-row items-center sm:justify-between">
            {/* Selection info */}
            {selectionColumn ? (
              <p className="text-sm text-muted-foreground">
                <span className="font-medium">{selectedCount}</span> dari{' '}
                <span className="font-medium">
                  {table.getRowModel().rows.length}
                </span>{' '}
                baris terpilih
              </p>
            ) : (
              <div />
            )}

            {/* Page navigation */}
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(pagination.currentPage - 1)}
                disabled={!pagination.hasPreviousPage}
              >
                Sebelumnya
              </Button>

              <div className="flex items-center gap-1.5 text-sm">
                <span className="text-muted-foreground">Hal</span>
                <input
                  type="number"
                  min={1}
                  max={pagination.totalPages}
                  value={pageInput}
                  onChange={(e) => setPageInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') commitPageInput(pageInput)
                  }}
                  onBlur={() => commitPageInput(pageInput)}
                  className="w-14 h-8 text-center border rounded-md text-sm bg-background"
                />
                <span className="text-muted-foreground">
                  / {pagination.totalPages || 1}
                </span>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => onPageChange(pagination.currentPage + 1)}
                disabled={!pagination.hasNextPage}
              >
                Berikutnya
              </Button>
            </div>

            {/* Total info */}
            <p className="text-sm text-muted-foreground">
              {pagination.totalItems > 0 ? (
                <>
                  {startItem}–{endItem} dari {pagination.totalItems}
                </>
              ) : (
                'Tidak ada data'
              )}
            </p>
          </div>
        )}
      </div>
    </PermissionWrapper>
  )
}
