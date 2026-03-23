import ky, { type KyInstance } from 'ky'

const SERVER_URL = import.meta.env.VITE_SERVER_URL

// --- Shared lock state ---
let isRefreshing = false
let refreshPromise: Promise<boolean | null> | null = null

export const kyClient: KyInstance = ky.create({
  timeout: 30000,
  throwHttpErrors: true,
  retry: { limit: 0 },
  credentials: 'include',
  hooks: {
    beforeRequest: [
      async () => {
        // If refresh in progress → wait for it or throw
        if (isRefreshing && refreshPromise) {
          const ok = await refreshPromise
          if (!ok)
            throw new Error('Tidak terotorisasi: gagal memperbarui token')
        }
      },
    ],
    afterResponse: [
      async (request, _options, response) => {
        // 401 = expired or invalid token
        if (
          response.status === 401 &&
          !request.url.includes('/auth/refresh-session')
        ) {
          // if another refresh already running → wait for it
          if (isRefreshing && refreshPromise) {
            const ok = await refreshPromise
            if (!ok) {
              throw new Error('Tidak terotorisasi: gagal memperbarui token')
            }

            // retry after successful refresh
            return ky(request, _options)
          }

          // otherwise start a new refresh
          isRefreshing = true
          refreshPromise = handleUnauthorized()
          const isRefreshSuccess = await refreshPromise
          isRefreshing = false
          refreshPromise = null

          if (!isRefreshSuccess && window.location.pathname !== '/login') {
            // clearCookies()
            window.location.href = '/login'
            throw new Error('Failed to refresh session')
          }

          // retry original request with new sessionId
          return ky(request, _options)
        }

        return response
      },
    ],
  },
})

/**
 * --- Manual token refresh handler ---
 * Uses raw fetch to avoid recursion through kyClient.
 */
const handleUnauthorized = async (): Promise<boolean | null> => {
  try {
    const res = await fetch(`${SERVER_URL}/auth/refresh-session`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    })

    if (res.ok) {
      window.dispatchEvent(new CustomEvent('monolit:onPingServer'))
      return true
    }

    return false
  } catch {
    return false
  }
}
