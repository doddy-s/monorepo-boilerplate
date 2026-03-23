import { RouterProvider } from '@tanstack/react-router'
import ReactDOM from 'react-dom/client'
import { router } from './lib/tanstack-router.lib'
import { getDeviceId } from './utils/get-device-id.util'
import { getOrFetchAuthInfo } from './utils/get-or-fetch-auth-info.util'

getDeviceId()
getOrFetchAuthInfo({ forceFetch: true })

const rootElement = document.getElementById('app')!

if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(<RouterProvider router={router} />)
}
