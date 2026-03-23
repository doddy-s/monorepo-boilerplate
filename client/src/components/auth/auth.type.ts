import { AuthInfoType, PermissionMapType } from '@mono/shared/types'
import { PERMISSIONS } from 'node_modules/@mono/shared/src/constants'

export interface AuthContextType {
  authInfo: AuthInfoType
  can: (action: keyof PermissionMapType, permission: PERMISSIONS) => boolean
}
