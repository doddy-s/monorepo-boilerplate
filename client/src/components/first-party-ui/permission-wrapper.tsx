import { PERMISSIONS } from '@mono/shared/constants'
import { PermissionMapType } from '@mono/shared/types'
import { useAuth } from '../auth/use-auth'

export function PermissionWrapper({
  children,
  permission,
  action,
  forceAllow = false,
}: {
  children: React.ReactNode
  permission?: PERMISSIONS
  action: keyof PermissionMapType
  forceAllow?: boolean
}) {
  const auth = useAuth()
  return (
    <>
      {(auth.authInfo.permissions?.[permission || '']?.[action] ||
        forceAllow) && <>{children}</>}
    </>
  )
}
