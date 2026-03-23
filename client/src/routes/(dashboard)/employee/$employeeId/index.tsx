import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { honoClient } from '@/lib/hono-client.lib'
import { useModal } from '@/components/modal/use-modal'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { BanIcon, EditIcon, UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmployeeMutationModal } from '../-employee-mutation.modal'
import { Separator } from '@/components/ui/separator'
import { EmployeeDeletionModal } from '../-employee-deletion.modal'
import { BackButton } from 'src/components/first-party-ui/back-button'
import { InfoItem } from 'src/components/first-party-ui/info-item'
import { AutoColorBadge } from 'src/components/first-party-ui/auto-color-badge'
import { StatusBadge } from 'src/components/first-party-ui/status-badge'
import { Banner } from 'src/components/first-party-ui/banner'
import { formatDate } from 'src/utils/format-date'
import { PermissionWrapper } from 'src/components/first-party-ui/permission-wrapper'

export const Route = createFileRoute('/(dashboard)/employee/$employeeId/')({
  component: RouteComponent,
  staticData: {
    title: 'Detail Karyawan',
  },
})

function RouteComponent() {
  const { employeeId } = Route.useParams()
  const modal = useModal()

  const employeeQuery = useSuspenseQuery({
    queryKey: ['employee', employeeId],
    queryFn: async () => {
      const res = await honoClient.employee.$get({ query: { id: employeeId } })
      return (await res.json()).data
    },
  })

  const employee = employeeQuery.data

  const handleDelete = () => {
    modal.openModal({
      title: 'Nonaktifkan Karyawan',
      content: <EmployeeDeletionModal ids={[employeeId]} />,
    })
  }

  const handleEdit = () => {
    modal.openModal({
      title: 'Edit Data Karyawan',
      content: <EmployeeMutationModal employeeId={employeeId} />,
    })
  }

  return (
    <div className="space-y-6 pb-8">
      <BackButton />

      {/* Status Banner */}
      {employee.deletedAt && (
        <Banner
          variant="danger"
          title="Karyawan Nonaktif"
          description="Karyawan ini telah dinonaktifkan dan tidak dapat mengakses sistem"
        />
      )}

      {/* Main Content Card */}
      <Card className="shadow-md">
        <CardContent className="space-y-6">
          {/* Header */}
          <CardTitle className="flex flex-col lg:flex-row gap-2">
            <div className="flex flex-row items-start gap-4 p-2">
              <div className="p-2 rounded-lg bg-muted-foreground/25">
                <UserIcon className="w-8 h-8" />
              </div>
              <div className="flex flex-col">
                <h2 className="font-semibold">Detail Karyawan</h2>
                <p className="font-normal text-muted-foreground">
                  Informasi Lengkap, Status, dan Aktivitas Karyawan
                </p>
              </div>
            </div>

            {/* Action Section */}
            <div className="ml-0 lg:ml-auto"></div>
            <PermissionWrapper permission="employee" action="delete">
              {!employee.deletedAt && (
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  aria-label="Nonaktifkan karyawan"
                  className="gap-1.5 cursor-pointer"
                >
                  <BanIcon className="w-4 h-4" />
                  Nonaktifkan Karyawan
                </Button>
              )}
            </PermissionWrapper>
            <PermissionWrapper permission="employee" action="update">
              <Button
                variant="default"
                onClick={handleEdit}
                aria-label="Edit karyawan"
                className="gap-1.5 cursor-pointer"
              >
                <EditIcon className="w-4 h-4" />
                Edit Data Karyawan
              </Button>
            </PermissionWrapper>
          </CardTitle>

          {/* Informasi Karyawan Section */}
          <Separator />
          <div>
            <h3 className="font-semibold tracking-wide uppercase mb-4">
              Informasi Karyawan
            </h3>
            <div className="">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <InfoItem label="Nama Karyawan" value={employee.name} />
                <InfoItem
                  label="Nama Lengkap"
                  value={employee.fullName || employee.name}
                />
                <InfoItem
                  label="Role"
                  value={
                    <div className="flex flex-wrap gap-1">
                      {employee.roleNames.map((role) => (
                        <AutoColorBadge key={role}>{role}</AutoColorBadge>
                      ))}
                    </div>
                  }
                />
                <InfoItem
                  label="Status"
                  value={<StatusBadge isInactive={!!employee.deletedAt} />}
                />
              </div>
            </div>
          </div>

          {/* Informasi Kontak Section */}
          <Separator />
          <div>
            <h3 className="font-semibold uppercase tracking-wide mb-4">
              Informasi Kontak
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <InfoItem
                label="No. Telepon"
                value={
                  employee.phoneNumber ? (
                    <a
                      href={`https://wa.me/${employee.phoneNumber.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-link"
                    >
                      {employee.phoneNumber}
                    </a>
                  ) : (
                    '-'
                  )
                }
              />
              <InfoItem label="E-mail" value={employee.email || '-'} />
            </div>
          </div>

          {/* Dokumen Section */}
          <Separator />
          <div>
            <h3 className="font-semibold uppercase tracking-wide mb-4">
              Dokumen
            </h3>
            <div className="grid grid-cols-1 gap-6">
              <InfoItem
                label="Tanda Tangan"
                value={
                  <div className="h-28 w-36 rounded-lg border bg-muted/30 flex items-center justify-center mt-2">
                    {employee.signatureFile?.url ? (
                      <img
                        src={employee.signatureFile.url}
                        alt="signature"
                        className="max-h-full max-w-full object-contain p-2"
                      />
                    ) : (
                      <span className="text-muted-foreground italic">
                        Belum ada tanda tangan
                      </span>
                    )}
                  </div>
                }
              />
            </div>
          </div>

          {/* Aktivitas Section */}
          <Separator />
          <div>
            <h3 className="font-semibold uppercase tracking-wide mb-4">
              Aktivitas
            </h3>
            <div className="grid grid-cols-1 gap-6">
              <InfoItem
                label="Aktivitas Terakhir"
                value={formatDate(employee.lastSeen)}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
