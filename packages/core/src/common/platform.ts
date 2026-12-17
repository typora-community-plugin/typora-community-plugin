import type { App } from 'src/app'

export type Platform = App['platform']

/** Product names, the same in every language. */
export const platformNames: Record<Platform, string> = {
  darwin: 'macOS',
  linux: 'Linux',
  win32: 'Windows',
}

export function isPlatform(value: unknown): value is Platform {
  return value === 'win32' || value === 'darwin' || value === 'linux'
}

export function platformName(value: string): string {
  return isPlatform(value) ? platformNames[value] : value
}

/**
 * Keep the known platform values of an untrusted list, without duplicates.
 * Anything else is dropped instead of reaching the DOM or a lookup table.
 */
export function knownPlatforms(values: unknown): Platform[] {
  if (!Array.isArray(values)) return []

  const result: Platform[] = []
  for (const value of values) {
    if (isPlatform(value) && !result.includes(value)) result.push(value)
  }
  return result
}
