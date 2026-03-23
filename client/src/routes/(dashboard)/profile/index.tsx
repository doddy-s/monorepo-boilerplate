import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { createFileRoute } from '@tanstack/react-router'
import { UserIcon, LogOutIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useAuth } from '@/components/auth/use-auth'
import { honoClient } from '@/lib/hono-client.lib'
import { InfoItem } from 'src/components/first-party-ui/info-item'
import { AutoColorBadge } from 'src/components/first-party-ui/auto-color-badge'
import { useCustomMutation } from 'src/hooks/use-custom-mutation'

export const Route = createFileRoute('/(dashboard)/profile/')({
  component: RouteComponent,
  staticData: {
    title: 'Profil',
  },
})

function RouteComponent() {
  const { authInfo } = useAuth()

  const logoutMutation = useCustomMutation({
    mutationFn: () => honoClient.auth.logout.$get({}),
    onSuccess: () => {
      window.location.href = '/login'
    },
  })

  const handleLogout = async () => {
    logoutMutation.mutate()
  }

  return (
    <div className="space-y-6 pb-8">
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
                <h2 className="font-semibold">Profil Saya</h2>
                <p className="font-normal text-muted-foreground">
                  Informasi Akun Anda
                </p>
              </div>
            </div>

            {/* Action Section */}
            <div className="ml-0 lg:ml-auto"></div>
            <Button
              variant="destructive"
              onClick={handleLogout}
              aria-label="Keluar"
              className="gap-1.5 cursor-pointer"
              disabled={logoutMutation.isPending}
            >
              <LogOutIcon className="w-4 h-4" />
              Keluar
            </Button>
          </CardTitle>

          {/* Informasi Akun Section */}
          <Separator />
          <div>
            <h3 className="font-semibold tracking-wide uppercase mb-4">
              Informasi Akun
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <InfoItem label="Nama Pengguna" value={authInfo.username} />
              <InfoItem
                label="Role"
                value={
                  <div className="flex flex-wrap gap-1">
                    {authInfo.roles && authInfo.roles.length > 0
                      ? authInfo.roles.map((role) => (
                          <AutoColorBadge key={role}>{role}</AutoColorBadge>
                        ))
                      : '-'}
                  </div>
                }
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
