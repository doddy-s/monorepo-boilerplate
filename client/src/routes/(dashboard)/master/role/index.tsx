import {
  createActionColumn,
  createTagsColumn,
  createTextColumn,
} from '@/components/data-table/column-factory'
import { DataTable } from '@/components/data-table/data-table'
import { useSelectionColumn } from '@/components/data-table/use-selection-column'
import { useModal } from '@/components/modal/use-modal'
import { honoClient } from '@/lib/hono-client.lib'
import type { RoleRowType } from '@mono/shared/types'
import { DataTableQuerySchema, RoleRowSchema } from '@mono/shared/types'
import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { SquarePenIcon } from 'lucide-react'
import { useAuth } from 'src/components/auth/use-auth'
import { RoleDeletionModal } from './-role-deletion.modal'
import { RoleMutationModal } from './-role-mutation.modal'

export const Route = createFileRoute('/(dashboard)/master/role/')({
  component: RouteComponent,
  staticData: {
    title: 'Role',
  },
  validateSearch: DataTableQuerySchema,
})

function RouteComponent() {
  const search = Route.useSearch()
  const modal = useModal()
  const auth = useAuth()

  const roleDataTableQuery = useQuery({
    queryKey: ['role-data-table', search],
    queryFn: async () => {
      const res = await honoClient.role['data-table'].$post({
        json: search,
      })
      return (await res.json()).data
    },
  })

  const selectionColumn = useSelectionColumn('id')

  return (
    <DataTable<RoleRowType>
      permission="role"
      columns={[
        createTextColumn({
          id: 'name',
          accessorKey: 'name',
          header: 'Nama',
          sortable: true,
          size: 200,
        }),
        createTextColumn({
          id: 'description',
          accessorKey: 'description',
          header: 'Deskripsi',
          size: 300,
        }),
        createTagsColumn({
          id: 'idPredefined',
          accessorKey: 'createdBy',
          header: 'Dibuat Oleh',
          size: 150,
        }),
        createActionColumn({
          icon: SquarePenIcon,
          label: 'Edit',
          hidden: !auth.can('update', 'role'),
          onAction: (row) => {
            modal.openModal({
              title: 'Edit Role',
              closeOnOverlay: false,
              content: <RoleMutationModal roleId={row.id} />,
            })
          },
        }),
      ]}
      data={roleDataTableQuery.data?.items ?? []}
      zodSchema={RoleRowSchema}
      dataTableQuery={search}
      searchPlaceholder="Cari Nama, Deskripsi..."
      hasSearchInput
      selectionColumn={selectionColumn}
      filterOptions={roleDataTableQuery.data?.filterOptions}
      pagination={roleDataTableQuery.data?.pagination}
      isLoading={roleDataTableQuery.isLoading}
      createButtonLabel="Tambah Role"
      onCreateButtonClick={() =>
        modal.openModal({
          title: 'Tambah Role',
          closeOnOverlay: false,
          content: <RoleMutationModal />,
        })
      }
      deleteButtonLabel="Hapus Role"
      onDeleteButtonClick={(ids) => {
        modal.openModal({
          title: 'Hapus Role',
          content: (
            <RoleDeletionModal
              ids={ids.map(String)}
              onSuccess={() => selectionColumn.reset()}
            />
          ),
        })
      }}
    />
  )
}
