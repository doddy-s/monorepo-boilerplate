import { honoClient } from '@/lib/hono-client.lib'
import { deleteCache, getCache, setCache } from '@/utils/cache.util'
import { AuthInfoSchema, AuthInfoType } from '@mono/shared/types'

const SERVER_URL = import.meta.env.VITE_SERVER_URL
const AUTH_INFO_CACHE_KEY = 'authInfo'

let inflightRequest: Promise<void> | null = null

export async function getOrFetchAuthInfo({
  forceFetch = false,
  isUsingHonoClient = true,
} = {}): Promise<AuthInfoType | null> {
  const cached = getCache(AUTH_INFO_CACHE_KEY, AuthInfoSchema)
  if (cached && !forceFetch) return cached

  // If a fetch is already in-flight, wait for it to finish then read from cache
  if (inflightRequest) {
    await inflightRequest
    return getCache(AUTH_INFO_CACHE_KEY, AuthInfoSchema)
  }

  inflightRequest = (async () => {
    const res = isUsingHonoClient
      ? await honoClient.auth.whoami.$get()
      : await fetch(`${SERVER_URL}/auth/whoami`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
        })

    const resData = (await res.json())?.data

    const parsed = AuthInfoSchema.safeParse(resData)
    if (!parsed.success) return

    setCache(AUTH_INFO_CACHE_KEY, AuthInfoSchema, parsed.data)
  })()
    .catch(() => {
      deleteCache(AUTH_INFO_CACHE_KEY)
    })
    .finally(() => {
      inflightRequest = null
    })

  await inflightRequest
  return getCache(AUTH_INFO_CACHE_KEY, AuthInfoSchema)
}
