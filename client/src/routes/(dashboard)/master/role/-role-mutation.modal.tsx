import { useModal } from '@/components/modal/use-modal'
import { Button } from '@/components/ui/button'
import { useCustomMutation } from '@/hooks/use-custom-mutation'
import { honoClient } from '@/lib/hono-client.lib'
import { useForm } from '@tanstack/react-form'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Spinner } from '@/components/ui/spinner'
import {
  type RoleFormType,
  RoleMutationSchema,
  type RoleMutationType,
  type RolePermissionInputType,
} from '@mono/shared/types'
import { TextInput } from '@/components/form/text-input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

function toKebabCase(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export function RoleMutationModal({ roleId }: { roleId?: string }) {
  const modal = useModal()

  const permissionQuery = useSuspenseQuery({
    queryKey: ['permission-list'],
    queryFn: async () => {
      const res = await honoClient['private-list'].permission.$get()
      return (await res.json()).data
    },
  })

  const roleQuery = useSuspenseQuery({
    queryKey: ['role', roleId],
    queryFn: async () => {
      if (!roleId) return null
      const res = await honoClient.role.$get({ query: { id: roleId } })
      return (await res.json()).data
    },
  })

  const mutation = useCustomMutation({
    mutationKey: ['roles'],
    mutationFn: async (data: RoleMutationType) => {
      const res = data.id
        ? await honoClient.role.$put({ json: data })
        : await honoClient.role.$post({ json: data })
      return await res.json()
    },
    onSuccess: () => {
      modal.closeAllModals()
    },
  })

  const role = roleQuery.data
  const allPermissions = permissionQuery.data ?? []

  const buildPermissions = (): RolePermissionInputType[] => {
    return allPermissions.map((p) => {
      const existing = role?.permissions?.find(
        (rp) => rp.permissionId === p.value,
      )
      return {
        permissionId: p.value,
        permissionName: p.label,
        permissionDescription: p.description,
        permissionIsCrud: p.isCrud,
        create: existing?.create ?? false,
        read: existing?.read ?? false,
        update: existing?.update ?? false,
        delete: existing?.delete ?? false,
        do: existing?.do ?? false,
      }
    })
  }

  const defaultValues: RoleFormType = role
    ? {
        id: role.id,
        name: role.name,
        slug: role.slug,
        description: role.description ?? '',
        isPredefined: role.isPredefined,
        permissions: buildPermissions(),
      }
    : {
        id: undefined,
        name: '',
        slug: '',
        description: '',
        isPredefined: false,
        permissions: buildPermissions(),
      }

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: RoleMutationSchema,
    },
    onSubmit: async ({ value }) => {
      const parsedValue = RoleMutationSchema.parse(value)
      mutation.mutate(parsedValue)
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
      className="flex flex-col max-h-[80vh]"
    >
      <div className="overflow-y-auto pr-2 space-y-4">
        <form.Field
          name="name"
          children={(field) => (
            <TextInput
              label="Nama"
              name="name"
              value={field.state.value ?? ''}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(e) => {
                field.handleChange(e.target.value)
                if (!role?.isPredefined) {
                  form.setFieldValue('slug', toKebabCase(e.target.value))
                }
              }}
              required
              disabled={role?.isPredefined}
              placeholder="Masukkan nama role"
            />
          )}
        />
        <form.Field
          name="slug"
          children={(field) => (
            <TextInput
              label="Slug"
              name="slug"
              value={field.state.value ?? ''}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(e) => field.handleChange(e.target.value)}
              disabled
              placeholder="Otomatis dari nama"
            />
          )}
        />
        <form.Field
          name="description"
          children={(field) => (
            <TextInput
              label="Deskripsi"
              name="description"
              value={field.state.value ?? ''}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Masukkan deskripsi role"
            />
          )}
        />

        <div className="space-y-2">
          <Label className="text-sm font-medium leading-none">Hak Akses</Label>
          <div className="border rounded-md overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-2 font-medium">Modul</th>
                  <th className="text-left p-2 font-medium w-16">Buat</th>
                  <th className="text-left p-2 font-medium w-16">Baca</th>
                  <th className="text-left p-2 font-medium w-16">Ubah</th>
                  <th className="text-left p-2 font-medium w-16">Hapus</th>
                  <th className="text-left p-2 font-medium w-16">Bisa</th>
                </tr>
              </thead>
              <tbody>
                <form.Field name="permissions" mode="array">
                  {(field) =>
                    field.state.value?.map((perm, i) => (
                      <tr
                        key={perm?.permissionId ?? i}
                        className="border-b last:border-b-0"
                      >
                        <td className="p-2 capitalize">
                          {perm?.permissionDescription ?? '-'}
                        </td>
                        {(
                          ['create', 'read', 'update', 'delete', 'do'] as const
                        ).map((action) => (
                          <td key={action} className="text-center p-2">
                            <form.Field name={`permissions[${i}].${action}`}>
                              {(subField) => (
                                <Checkbox
                                  checked={!!subField.state.value}
                                  onCheckedChange={(checked) =>
                                    subField.handleChange(!!checked)
                                  }
                                  disabled={
                                    (action === 'do' &&
                                      perm?.permissionIsCrud) ||
                                    (action !== 'do' && !perm?.permissionIsCrud)
                                  }
                                />
                              )}
                            </form.Field>
                          </td>
                        ))}
                      </tr>
                    ))
                  }
                </form.Field>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-4 pt-4 border-t shrink-0">
        <Button
          type="button"
          variant="outline"
          onClick={() => modal.closeAllModals()}
        >
          Batal
        </Button>
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending && <Spinner />}
          {roleId ? 'Perbarui' : 'Buat'} Role
        </Button>
      </div>
    </form>
  )
}
