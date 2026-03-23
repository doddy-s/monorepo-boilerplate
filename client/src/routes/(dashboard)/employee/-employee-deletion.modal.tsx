import { useModal } from '@/components/modal/use-modal'
import { Button } from '@/components/ui/button'
import { Spinner } from '@/components/ui/spinner'
import { useCustomMutation } from '@/hooks/use-custom-mutation'
import { honoClient } from '@/lib/hono-client.lib'

export function EmployeeDeletionModal({
  ids,
  onSuccess,
}: {
  ids: string[]
  onSuccess?: () => void
}) {
  const modal = useModal()

  const mutation = useCustomMutation({
    mutationKey: ['employees', 'delete'],
    mutationFn: async (ids: string[]) => {
      const res = await honoClient.employee.$delete({ query: { ids } })
      return await res.json()
    },
    onSuccess: () => {
      onSuccess?.()
      modal.closeAllModals()
    },
  })

  return (
    <div className="flex flex-col">
      <div className="space-y-3 py-2">
        <p className="text-sm text-muted-foreground">
          Apakah Anda yakin ingin menonaktifkan{' '}
          <span className="font-semibold text-foreground">{ids.length}</span>{' '}
          karyawan yang dipilih?
        </p>
      </div>
      <div className="flex justify-end gap-2 mt-4 pt-4 border-t shrink-0">
        <Button
          type="button"
          variant="outline"
          onClick={() => modal.closeAllModals()}
          disabled={mutation.isPending}
        >
          Batal
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={() => mutation.mutate(ids)}
          disabled={mutation.isPending}
        >
          {mutation.isPending && <Spinner />}
          Nonaktifkan Karyawan
        </Button>
      </div>
    </div>
  )
}
