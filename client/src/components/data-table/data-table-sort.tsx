import React from 'react'
import type { SortingState } from '@tanstack/react-table'
import type { DataTableQueryType } from '@mono/shared/types'

export function useDataTableSort(
  initialDataTableQuery: DataTableQueryType,
  setDataTableQueryState: React.Dispatch<
    React.SetStateAction<DataTableQueryType>
  >,
) {
  const [sorting, setSorting] = React.useState<SortingState>(
    initialDataTableQuery?.sortQueries?.map((sort) => ({
      id: sort.by,
      desc: sort.order === 'desc',
    })) ?? [],
  )

  React.useEffect(() => {
    setDataTableQueryState((prev) => ({
      ...prev,
      sortQueries: sorting.map((s) => ({
        by: s.id,
        order: s.desc ? 'desc' : 'asc',
      })),
    }))
  }, [sorting, setDataTableQueryState])

  return { sorting, setSorting }
}

export default useDataTableSort
