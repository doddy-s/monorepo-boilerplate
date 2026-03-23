import {
  createActionColumn,
  createDateColumn,
  createStatusColumn,
  createTagsColumn,
  createTextColumn,
} from '@/components/data-table/column-factory'
import { DataTable } from '@/components/data-table/data-table'
import { useSelectionColumn } from '@/components/data-table/use-selection-column'
import { useModal } from '@/components/modal/use-modal'
import { honoClient } from '@/lib/hono-client.lib'
import type { EmployeeRowType } from '@mono/shared/types'
import { DataTableQuerySchema, EmployeeRowSchema } from '@mono/shared/types'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { InfoIcon, SquarePenIcon } from 'lucide-react'
import { EmployeeDeletionModal } from './-employee-deletion.modal'
import { EmployeeMutationModal } from './-employee-mutation.modal'
import { useAuth } from 'src/components/auth/use-auth'

export const Route = createFileRoute('/(dashboard)/employee/')({
  component: RouteComponent,
  staticData: {
    title: 'Karyawan',
  },
  validateSearch: DataTableQuerySchema,
})

function RouteComponent() {
  const search = Route.useSearch()
  const modal = useModal()
  const auth = useAuth()
  const navigate = useNavigate()

  const employeeDataTableQuery = useQuery({
    queryKey: ['employee-data-table', search],
    queryFn: async () => {
      const res = await honoClient.employee['data-table'].$post({
        json: search,
      })
      return (await res.json()).data
    },
  })

  const selectionColumn = useSelectionColumn('id')

  return (
    <DataTable<EmployeeRowType>
      permission="employee"
      columns={[
        createTextColumn({
          id: 'name',
          accessorKey: 'name',
          header: 'Nama',
          sortable: true,
          size: 200,
        }),
        createTextColumn({
          id: 'fullName',
          accessorKey: 'fullName',
          header: 'Nama Lengkap',
          sortable: true,
          size: 300,
        }),
        createTagsColumn({
          id: 'roleNames',
          accessorKey: 'roleNames',
          header: 'Role',
          size: 260,
        }),
        createDateColumn({
          id: 'lastSeen',
          accessorKey: 'lastSeen',
          header: 'Terakhir Aktif',
          size: 160,
        }),
        createStatusColumn({
          id: 'deleted',
          accessorKey: 'deleted',
          header: 'Status',
          sortable: false,
          size: 120,
        }),
        createActionColumn({
          icon: SquarePenIcon,
          label: 'Edit',
          hidden: !auth.can('update', 'employee'),
          onAction: (row) => {
            modal.openModal({
              title: 'Edit Karyawan',
              closeOnOverlay: false,
              content: <EmployeeMutationModal employeeId={row.id} />,
            })
          },
        }),
        createActionColumn({
          icon: InfoIcon,
          label: 'Detail',
          onAction: (row) => {
            navigate({
              to: '/employee/$employeeId',
              params: { employeeId: row.id },
            })
          },
        }),
      ]}
      data={employeeDataTableQuery.data?.items ?? []}
      zodSchema={EmployeeRowSchema}
      dataTableQuery={search}
      searchPlaceholder="Cari Nama, Nama Lengkap..."
      hasSearchInput
      selectionColumn={selectionColumn}
      filterOptions={employeeDataTableQuery.data?.filterOptions}
      pagination={employeeDataTableQuery.data?.pagination}
      isLoading={employeeDataTableQuery.isLoading}
      createButtonLabel="Tambah Karyawan"
      onCreateButtonClick={() =>
        modal.openModal({
          title: 'Tambah Karyawan',
          closeOnOverlay: false,
          content: <EmployeeMutationModal />,
        })
      }
      deleteButtonLabel="Nonaktifkan Karyawan"
      onDeleteButtonClick={(ids) => {
        modal.openModal({
          title: 'Nonaktifkan Karyawan',
          content: (
            <EmployeeDeletionModal
              ids={ids.map(String)}
              onSuccess={() => selectionColumn.reset()}
            />
          ),
        })
      }}
    />
  )
}
