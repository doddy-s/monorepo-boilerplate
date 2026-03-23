import { randomUUID } from '@/utils/random-uuid.util'
import type { Column, ColumnDef, Row, Table } from '@tanstack/react-table'
import type { LucideIcon } from 'lucide-react'
import { ArrowDownIcon, ArrowUpIcon, ChevronsUpDownIcon } from 'lucide-react'
import type { JSX } from 'react'
import { AutoColorBadge } from '../first-party-ui/auto-color-badge'
import { StatusBadge } from '../first-party-ui/status-badge'
import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'

/**
 * Renders a selection checkbox for either a table header (select all) or a row (select single).
 */
export const createSelectionColumnTemplate = <T,>({
  table,
  row,
}: {
  table?: Table<T>
  row?: Row<T>
}): JSX.Element | null => {
  if (table) {
    return (
      <div className="flex w-5 items-center justify-end px-1">
        <Checkbox
          className="border-muted-foreground bg-primary-foreground"
          checked={table.getIsAllRowsSelected()}
          onClick={table.getToggleAllRowsSelectedHandler()}
        />
      </div>
    )
  }

  if (row) {
    return (
      <div className="flex w-5 items-center justify-end px-1">
        <Checkbox
          className="border-muted-foreground"
          checked={row.getIsSelected()}
          onCheckedChange={row.getToggleSelectedHandler()}
        />
      </div>
    )
  }

  return null
}

/**
 * Renders a sortable column header with a label and sort toggle icon.
 */
export const createSortableHeader = (
  label: string,
  column: Column<any, any>,
): JSX.Element => {
  const isColumn = column && typeof column.getIsSorted === 'function'

  if (!isColumn) {
    return (
      <div className="flex items-center gap-2">
        <span>{label}</span>
        <ChevronsUpDownIcon className="h-3 w-3 opacity-60" />
      </div>
    )
  }

  const isSorted = column.getIsSorted()
  const toggle = column.getToggleSortingHandler()

  return (
    <button
      type="button"
      className="flex items-center gap-2 hover:text-foreground transition-colors -ml-2 px-2 py-1 rounded-md hover:bg-muted/50"
      onClick={toggle}
    >
      <span>{label}</span>
      {isSorted === 'asc' ? (
        <ArrowUpIcon className="h-3 w-3" />
      ) : isSorted === 'desc' ? (
        <ArrowDownIcon className="h-3 w-3" />
      ) : (
        <ChevronsUpDownIcon className="h-3 w-3 opacity-60" />
      )}
    </button>
  )
}

/**
 * Creates a simple text column that displays data as plain text.
 */
export const createTextColumn = <TData,>(config: {
  id: string
  accessorKey: keyof TData & string
  header: string
  sortable?: boolean
  size?: number
}): ColumnDef<TData> => {
  const { id, accessorKey, header, sortable = false, size = 200 } = config

  return {
    id,
    accessorFn: (row) => row[accessorKey],
    header: sortable
      ? ({ column }) => createSortableHeader(header, column)
      : () => <span>{header}</span>,
    cell: ({ getValue }) => {
      const value = getValue()
      return (
        <span className="text-sm">{value != null ? String(value) : '-'}</span>
      )
    },
    maxSize: size,
    minSize: size,
    enableSorting: sortable,
  }
}

/**
 * Creates the selection column with checkboxes for row selection.
 */
export const createSelectionColumn = <TData,>(): ColumnDef<TData> => ({
  id: '_select',
  header: ({ table }) => createSelectionColumnTemplate({ table }),
  cell: ({ row }) => createSelectionColumnTemplate({ row }),
  size: 40,
})

/**
 * Creates an action column that renders a labelled button with an icon.
 */
export const createActionColumn = <TData,>(config: {
  id?: string
  header?: string
  label: string
  icon: LucideIcon
  onAction: (row: TData) => void
  size?: number
  iconSize?: number
  hidden?: boolean
  isDisabled?: (row: TData) => boolean
}): ColumnDef<TData> => {
  const {
    id = `action-${randomUUID()}`,
    header = '',
    label,
    icon: Icon,
    onAction,
    size = 120,
    iconSize = 16,
    hidden = false,
    isDisabled,
  } = config

  return {
    id,
    header: () => <span>{header}</span>,
    cell: hidden
      ? () => <></>
      : ({ row }) => {
          const disabled = isDisabled?.(row.original) ?? false
          return (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onAction(row.original)}
                disabled={disabled}
              >
                {label}
                <Icon size={iconSize} />
              </Button>
            </div>
          )
        },
    maxSize: size,
    minSize: size,
    enableSorting: false,
  }
}

export const createStatusColumn = <TData,>(config: {
  id: string
  accessorKey: keyof TData & string
  header: string
  sortable?: boolean
  size?: number
}): ColumnDef<TData> => {
  const { id, accessorKey, header, sortable = false, size = 120 } = config

  return {
    id,
    accessorFn: (row) => row[accessorKey],
    header: sortable
      ? ({ column }) => createSortableHeader(header, column)
      : () => <span>{header}</span>,
    cell: ({ getValue }) => {
      const value = getValue() as boolean | undefined
      const isInactive = value === true

      return <StatusBadge isInactive={isInactive} />
    },
    maxSize: size,
    minSize: size,
    enableSorting: sortable,
  }
}

/**
 * Creates a date column that displays a date value in localized format.
 */
export const createDateColumn = <TData,>(config: {
  id: string
  accessorKey: keyof TData & string
  header: string
  sortable?: boolean
  size?: number
}): ColumnDef<TData> => {
  const { id, accessorKey, header, sortable = false, size = 160 } = config

  return {
    id,
    accessorFn: (row) => row[accessorKey],
    header: sortable
      ? ({ column }) => createSortableHeader(header, column)
      : () => <span>{header}</span>,
    cell: ({ getValue }) => {
      const value = getValue()
      if (value == null)
        return <span className="text-sm text-muted-foreground">-</span>
      const date = value instanceof Date ? value : new Date(value as string)
      if (isNaN(date.getTime()))
        return <span className="text-sm text-muted-foreground">-</span>
      return (
        <span className="text-sm">
          {date.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })}
        </span>
      )
    },
    maxSize: size,
    minSize: size,
    enableSorting: sortable,
  }
}

/**
 * Creates a tags column that renders an array of strings as Badge chips.
 */
export const createTagsColumn = <TData,>(config: {
  id: string
  accessorKey: keyof TData & string
  header: string
  size?: number
}): ColumnDef<TData> => {
  const { id, accessorKey, header, size = 260 } = config

  return {
    id,
    accessorFn: (row) => row[accessorKey],
    header: () => <span>{header}</span>,
    cell: ({ getValue }) => {
      const value = getValue()
      if (!value)
        return <span className="text-sm text-muted-foreground">-</span>
      if (typeof value === 'string') {
        return <AutoColorBadge>{value}</AutoColorBadge>
      } else if (Array.isArray(value)) {
        if (value.length === 0)
          return <span className="text-sm text-muted-foreground">-</span>
        return (
          <div className="flex flex-wrap gap-1">
            {(value as string[]).map((tag, i) => (
              <AutoColorBadge key={i}>{tag}</AutoColorBadge>
            ))}
          </div>
        )
      } else {
        return <span className="text-sm text-muted-foreground">-</span>
      }
    },
    maxSize: size,
    minSize: size,
    enableSorting: false,
  }
}
