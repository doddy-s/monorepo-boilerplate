import { Outlet, createRootRoute } from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import '../styles.css'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/tanstack-query.lib'
import { Toaster } from '@/components/ui/sonner'
import { ModalProvider } from '@/components/modal/modal.provider'

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <>
      <QueryClientProvider client={queryClient}>
        <ModalProvider>
          <Outlet />
          <Toaster position="top-right" />
        </ModalProvider>
        <TanStackDevtools
          config={{
            position: 'bottom-right',
          }}
          plugins={[
            {
              name: 'TanStack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
            { name: 'TanStack Query', render: <ReactQueryDevtoolsPanel /> },
          ]}
        />
      </QueryClientProvider>
    </>
  )
}
