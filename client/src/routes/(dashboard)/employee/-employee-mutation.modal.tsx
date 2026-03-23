import { useModal } from '@/components/modal/use-modal'
import { Button } from '@/components/ui/button'
import { useCustomMutation } from '@/hooks/use-custom-mutation'
import { honoClient } from '@/lib/hono-client.lib'

import { useForm } from '@tanstack/react-form'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { Spinner } from '@/components/ui/spinner'
import {
  EmployeeFormType,
  EmployeeMutationSchema,
  EmployeeMutationType,
} from '@mono/shared/types'
import { TextInput } from '@/components/form/text-input'
import { MultiSelectInput } from 'src/components/form/multi-select-input'
import { RadioInput } from 'src/components/form/radio-input'

export function EmployeeMutationModal({ employeeId }: { employeeId?: string }) {
  const modal = useModal()

  const roleQuery = useQuery({
    queryKey: ['role-list'],
    queryFn: async () => {
      const res = await honoClient['public-list'].role.$get()
      return (await res.json()).data
    },
  })

  const employeeQuery = useSuspenseQuery({
    queryKey: ['employee', employeeId],
    queryFn: async () => {
      if (!employeeId) return null
      const res = await honoClient.employee.$get({ query: { id: employeeId } })
      return (await res.json()).data
    },
  })

  const mutation = useCustomMutation({
    mutationKey: ['employees'],
    mutationFn: async (data: EmployeeMutationType) => {
      const res = data.id
        ? await honoClient.employee.$put({
            json: data,
          })
        : await honoClient.employee.$post({
            json: data,
          })
      return await res.json()
    },
    onSuccess: () => {
      modal.closeAllModals()
    },
  })

  const employee = employeeQuery.data

  const defaultValues: EmployeeFormType = employee
    ? {
        id: employee.id,
        name: employee.name,
        fullName: employee.fullName || '',
        email: employee.email || '',
        phoneNumber: employee.phoneNumber || '',
        password: '',
        roleIds: employee.roleIds,
        deleted: !!employee.deletedAt,
      }
    : {
        id: undefined,
        name: '',
        fullName: '',
        email: '',
        phoneNumber: '',
        password: '',
        roleIds: [],
        deleted: false,
      }

  const form = useForm({
    defaultValues,
    validators: {
      onSubmit: EmployeeMutationSchema,
    },
    onSubmit: async ({ value }) => {
      const parsedValue = EmployeeMutationSchema.parse(value)
      if (employeeId && defaultValues.deleted != parsedValue.deleted) {
        modal.openModal({
          title: 'Konfimasi Status Karyawan',
          description: `Apakah Anda yakin ingin ${parsedValue.deleted ? 'menonaktifkan' : 'mengaktifkan'} karyawan ini?`,
          confirmText: parsedValue.deleted ? 'Nonaktifkan' : 'Aktifkan',
          cancelText: 'Batal',
          onConfirm: () => {
            mutation.mutate(parsedValue)
          },
          onCancel: () => {},
        })
      } else {
        mutation.mutate(parsedValue)
      }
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
              value={field.state.value}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(e) => field.handleChange(e.target.value)}
              required
              placeholder="Masukkan nama"
            />
          )}
        />
        <form.Field
          name="fullName"
          children={(field) => (
            <TextInput
              label="Nama Lengkap"
              name="fullName"
              value={field.state.value || ''}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Kosongkan jika sama dengan nama"
            />
          )}
        />
        <form.Field
          name="roleIds"
          children={(field) => (
            <MultiSelectInput
              label="Role"
              name="role"
              value={field.state.value}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(value) => field.handleChange(value)}
              placeholder="Pilih role"
              options={roleQuery.data ?? []}
              isLoading={roleQuery.isLoading}
            />
          )}
        />
        <form.Field
          name="phoneNumber"
          children={(field) => (
            <TextInput
              label="Nomor Telepon"
              name="phoneNumber"
              value={field.state.value || ''}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Masukkan nomor telepon"
            />
          )}
        />
        <form.Field
          name="email"
          children={(field) => (
            <TextInput
              label="Email"
              name="email"
              value={field.state.value || ''}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder="Masukkan email"
            />
          )}
        />
        <form.Field
          name="password"
          children={(field) => (
            <TextInput
              label="Password"
              name="password"
              value={field.state.value}
              error={field.state.meta.errors.at(0)?.message}
              onChange={(e) => field.handleChange(e.target.value)}
              placeholder={
                employeeId
                  ? 'Biarkan kosong untuk mempertahankan password saat ini'
                  : 'Isi Password'
              }
            />
          )}
        />
        {employeeId && (
          <form.Field
            name="deleted"
            children={(field) => (
              <RadioInput
                label="Status"
                name="deleted"
                value={field.state.value === true ? 'true' : 'false'}
                error={field.state.meta.errors.at(0)?.message}
                onChange={(value) => field.handleChange(value === 'true')}
                options={[
                  {
                    value: 'false',
                    label: 'Aktif',
                  },
                  {
                    value: 'true',
                    label: 'Nonaktif',
                  },
                ]}
              />
            )}
          />
        )}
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
          {employeeId ? 'Perbarui' : 'Buat'} Karyawan
        </Button>
      </div>
    </form>
  )
}
