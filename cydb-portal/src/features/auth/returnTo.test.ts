import { describe, expect, it } from 'vitest'
import { getSafeReturnTo } from './returnTo'

describe('getSafeReturnTo', () => {
  it('keeps an authenticated page on this origin, including query and hash', () => {
    expect(getSafeReturnTo('/services?tab=2#top')).toBe(
      '/services?tab=2#top',
    )
  })

  it('accepts an absolute URL on this origin', () => {
    expect(getSafeReturnTo(`${window.location.origin}/services`)).toBe(
      '/services',
    )
  })

  it.each([
    ['a missing value', null],
    ['an empty value', ''],
    ['another origin', 'https://evil.example/services'],
    ['a protocol-relative URL', '//evil.example/services'],
    ['a backslash-prefixed URL', '/\\evil.example/services'],
    ['a javascript URL', 'javascript:alert(1)'],
    ['an unauthenticated page', '/login'],
    ['an unknown page', '/does-not-exist'],
  ])('falls back to explore services for %s', (_description, value) => {
    expect(getSafeReturnTo(value)).toBe('/services')
  })
})
