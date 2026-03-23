import { useState, useEffect, useMemo } from 'react'
import { AuthContext } from './auth.context'
import type { AuthContextType } from './auth.type'
import { getOrFetchAuthInfo } from '@/utils/get-or-fetch-auth-info.util'
import { AuthInfoType } from '@mono/shared/types'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authInfo, setAuthInfo] = useState<AuthInfoType | null>(null)

  useEffect(() => {
    const loadAuthInfo = async () => {
      try {
        const authInfo = await getOrFetchAuthInfo()
        if (authInfo) setAuthInfo(authInfo)
      } catch (error) {
        console.error('Failed to load auth info', error)
      }
    }

    loadAuthInfo()
  }, [])

  const authContextValue = useMemo<AuthContextType>(
    () => ({
      authInfo: authInfo || {
        accountId: '',
        username: '',
        roles: [],
        permissions: {},
      },
      can: (action, permission) => {
        return authInfo?.permissions?.[permission]?.[action] ?? false
      },
    }),
    [authInfo],
  )

  return (
    <AuthContext.Provider value={authContextValue}>
      {children}
    </AuthContext.Provider>
  )
}
