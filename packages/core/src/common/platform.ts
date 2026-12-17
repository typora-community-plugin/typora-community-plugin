import type { App } from 'src/app'

export type Platform = App['platform']

export type OsType = 'Darwin' | 'Linux' | 'Windows'

type PlatformInfo = {
  /** Product name, the same in every language. */
  name: string
  /** OS family label used by the browser `os.type()` implementation. */
  osType: OsType
}

const platformInfos: Record<Platform, PlatformInfo> = {
  darwin: { name: 'macOS', osType: 'Darwin' },
  linux: { name: 'Linux', osType: 'Linux' },
  win32: { name: 'Windows', osType: 'Windows' },
}

export function isPlatform(value: unknown): value is Platform {
  return value === 'win32' || value === 'darwin' || value === 'linux'
}

export function platformName(value: string): string {
  return isPlatform(value) ? platformInfos[value].name : value
}

/** Map a platform to the `os.type()` label, falling back to Linux. */
export function platformOsType(value: string): OsType {
  return isPlatform(value) ? platformInfos[value].osType : 'Linux'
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
