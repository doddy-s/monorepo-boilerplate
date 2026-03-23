import { useState } from 'react'
import type { TableSelectionProps } from './data-table'

export const useSelectionColumn = <TRow>(
  rowIdKey: keyof TRow,
): TableSelectionProps<TRow> & { reset: () => void } => {
  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([])
  const onSelectionChange = (ids: Array<string | number>) => {
    setSelectedIds(ids)
  }
  const getRowId = (row: TRow): string | number => {
    const value = row[rowIdKey]
    // Return as-is if it's already string or number
    if (typeof value === 'string' || typeof value === 'number') {
      return value
    }
    // Otherwise convert to string
    return String(value)
  }
  const reset = () => {
    setSelectedIds([])
  }

  return {
    selectedIds,
    onSelectionChange,
    getRowId,
    reset,
  }
}
