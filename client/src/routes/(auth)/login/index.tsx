import { createFileRoute, Link } from '@tanstack/react-router'
import { LoginForm } from './-login-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { AccountTypeEnum } from '@mono/shared/types'

const LoginSearch = z.object({
  redirect: z.string().optional(),
  tab: AccountTypeEnum.optional(),
})

export const Route = createFileRoute('/(auth)/login/')({
  component: RouteComponent,
  validateSearch: LoginSearch,
})

function RouteComponent() {
  const { redirect, tab } = Route.useSearch()

  return (
    <>
      {tab ? (
        <LoginForm redirect={redirect} tab={tab} />
      ) : (
        <div className="flex items-center justify-center">
          <div className="w-full max-w-md space-y-8 px-4">
            <div className="flex flex-col gap-6 bg-background p-6 rounded-md">
              <div className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold text-center">
                  Selamat Datang
                </h1>
                <p className="text-sm text-muted-foreground text-center">
                  Silakan pilih kategori pengguna untuk melanjutkan ke sistem
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-center font-medium">Masuk Sebagai</p>

                <Button asChild size="lg">
                  <Link to="/login" search={{ tab: 'UNIT' }}>
                    Operator
                  </Link>
                </Button>

                <Button asChild size="lg">
                  <Link to="/login" search={{ tab: 'EMPLOYEE' }}>
                    Karyawan General
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
