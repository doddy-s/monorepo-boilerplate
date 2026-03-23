import { z } from 'zod'

const DEFAULT_TTL_MS = 5 * 60 * 1000 // 5 minutes

interface CacheEntry<T> {
  data: T
  expiresAt: number
}

const cacheEntrySchema = <T>(schema: z.ZodType<T>) =>
  z.object({
    data: schema,
    expiresAt: z.number(),
  })

export function setCache<T>(
  key: string,
  schema: z.ZodType<T>,
  data: T,
  ttlMs: number = DEFAULT_TTL_MS,
): void {
  const parsed = schema.safeParse(data)
  if (!parsed.success) {
    console.warn(
      `[cache] setCache: data validation failed for key "${key}"`,
      parsed.error,
    )
    return
  }

  const entry: CacheEntry<T> = {
    data: parsed.data,
    expiresAt: Date.now() + ttlMs,
  }

  try {
    localStorage.setItem(key, JSON.stringify(entry))
  } catch (err) {
    console.warn(
      `[cache] setCache: failed to write to localStorage for key "${key}"`,
      err,
    )
  }
}

export function getCache<T>(key: string, schema: z.ZodType<T>): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null

    const json: unknown = JSON.parse(raw)

    const entryParsed = cacheEntrySchema(schema).safeParse(json)
    if (!entryParsed.success) {
      localStorage.removeItem(key)
      return null
    }

    const { data, expiresAt } = entryParsed.data

    if (Date.now() > expiresAt) {
      localStorage.removeItem(key)
      return null
    }

    return data
  } catch {
    localStorage.removeItem(key)
    return null
  }
}

export function deleteCache(key: string): void {
  localStorage.removeItem(key)
}
