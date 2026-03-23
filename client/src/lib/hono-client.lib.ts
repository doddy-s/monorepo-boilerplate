import type { HonoAppType } from '@mono/server'
import { hc } from 'hono/client'
import { kyClient } from './ky-client.lib'

const SERVER_URL = import.meta.env.VITE_SERVER_URL

export const honoClient = hc<HonoAppType>('/', {
  fetch: async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = typeof input === 'string' ? input : input.toString()
    const normalizedPath = path.startsWith('/') ? path.slice(1) : path
    const response = await kyClient(`${SERVER_URL}/${normalizedPath}`, init)
    return response
  },
})
