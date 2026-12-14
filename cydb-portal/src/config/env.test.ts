import { afterEach, describe, expect, it, vi } from 'vitest'
import { getSocialMiddlewareUrl } from './env'

describe('getSocialMiddlewareUrl', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns the configured URL without trailing slashes', () => {
    vi.stubEnv('SOCIAL_MIDDLEWARE_URL', 'https://middleware.example/')

    expect(getSocialMiddlewareUrl()).toBe('https://middleware.example')
  })

  it('throws when the URL is not configured', () => {
    vi.stubEnv('SOCIAL_MIDDLEWARE_URL', '')

    expect(() => getSocialMiddlewareUrl()).toThrow('SOCIAL_MIDDLEWARE_URL')
  })
})
