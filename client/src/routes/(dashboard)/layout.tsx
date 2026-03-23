import { AuthProvider } from '@/components/auth/auth.provider'
import DashboardSidebarLayout from '@/components/sidebar/dashboard-sidebar'
import { getOrFetchAuthInfo } from '@/utils/get-or-fetch-auth-info.util'
import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/(dashboard)')({
  component: RouteComponent,
  beforeLoad: ({ location }) => {
    const authInfo = getOrFetchAuthInfo()

    if (!authInfo) {
      throw redirect({
        to: '/login',
        search: {
          redirect: location.href, // Remember where they wanted to go
        },
      })
    }
  },
})

function RouteComponent() {
  return (
    <>
      <AuthProvider>
        <DashboardSidebarLayout>
          <Outlet />
        </DashboardSidebarLayout>
      </AuthProvider>
    </>
  )
}
