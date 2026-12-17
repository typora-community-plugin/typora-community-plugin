import 'src/setup-test-env'
import { isPlatform, knownPlatforms, platformName, platformOsType } from 'src/common/platform'
import { describe, expect, test } from 'vitest'

describe('platform helpers', () => {
  test('recognizes only the three supported platforms', () => {
    expect(isPlatform('win32')).toBe(true)
    expect(isPlatform('darwin')).toBe(true)
    expect(isPlatform('linux')).toBe(true)
    expect(isPlatform('freebsd')).toBe(false)
    expect(isPlatform(undefined)).toBe(false)
    expect(isPlatform(null)).toBe(false)
    expect(isPlatform(42)).toBe(false)
  })

  test('maps platform values to product names and keeps unknown values', () => {
    expect(platformName('darwin')).toBe('macOS')
    expect(platformName('linux')).toBe('Linux')
    expect(platformName('win32')).toBe('Windows')
    expect(platformName('freebsd')).toBe('freebsd')
  })

  test('maps platforms to os.type() labels with Linux fallback', () => {
    expect(platformOsType('darwin')).toBe('Darwin')
    expect(platformOsType('linux')).toBe('Linux')
    expect(platformOsType('win32')).toBe('Windows')
    expect(platformOsType('freebsd')).toBe('Linux')
  })

  test('knownPlatforms keeps known values without duplicates and drops the rest', () => {
    expect(knownPlatforms(['win32', 'freebsd', 'win32', 'darwin'])).toEqual(['win32', 'darwin'])
    expect(knownPlatforms('win32')).toEqual([])
    expect(knownPlatforms(undefined)).toEqual([])
  })
})
