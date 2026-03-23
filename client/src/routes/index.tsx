import { createFileRoute, redirect } from '@tanstack/react-router'
import Cookies from 'js-cookie'

export const Route = createFileRoute('/')({
  component: App,
  beforeLoad: () => {
    // Check if user is authenticated
    const token = Cookies.get('sessionId')

    // Redirect to dashboard if authenticated, otherwise to login
    throw redirect({
      to: token ? '/dashboard' : '/login',
    })
  },
})

function App() {
  return (
    <>
      <p>MONOLIT MONOREPO</p>
    </>
  )
}
