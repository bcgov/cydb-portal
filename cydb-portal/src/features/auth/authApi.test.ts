import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  buildLoginUrl,
  buildLogoutUrl,
  fetchSessionStatus,
  refreshAndFetchSession,
  refreshSession,
} from './authApi'
import {
  MIDDLEWARE_URL,
  inOneHour,
  mockMiddleware,
  sessionResponse,
  statusResponse,
} from '../../test/middlewareMock'

describe('authApi', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  describe('fetchSessionStatus', () => {
    it('returns the session and sends cookies with the request', async () => {
      const expiresAt = inOneHour()
      const fetchMock = mockMiddleware({
        '/cydb/auth/status': [sessionResponse(expiresAt)],
      })

      const session = await fetchSessionStatus()

      expect(session).toEqual({
        user: { id: 'user-1', email: 'user@example.com', name: 'Test User' },
        contactMatched: true,
        expiresAt,
      })
      expect(fetchMock).toHaveBeenCalledWith(
        `${MIDDLEWARE_URL}/cydb/auth/status`,
        expect.objectContaining({ credentials: 'include' }),
      )
    })

    it('returns null when the session is not valid', async () => {
      mockMiddleware({ '/cydb/auth/status': [statusResponse(401)] })

      expect(await fetchSessionStatus()).toBeNull()
    })

    it('returns null when the response is malformed', async () => {
      mockMiddleware({
        '/cydb/auth/status': [() => Response.json({ user: null })],
      })

      expect(await fetchSessionStatus()).toBeNull()
    })

    it('returns null when the middleware cannot be reached', async () => {
      vi.stubEnv('SOCIAL_MIDDLEWARE_URL', MIDDLEWARE_URL)
      vi.stubGlobal(
        'fetch',
        vi.fn().mockRejectedValue(new TypeError('Failed to fetch')),
      )

      expect(await fetchSessionStatus()).toBeNull()
    })
  })

  describe('refreshSession', () => {
    it('posts to the refresh endpoint and returns true on success', async () => {
      const fetchMock = mockMiddleware({
        '/cydb/auth/refresh': [statusResponse(204)],
      })

      expect(await refreshSession()).toBe(true)
      expect(fetchMock).toHaveBeenCalledWith(
        `${MIDDLEWARE_URL}/cydb/auth/refresh`,
        expect.objectContaining({ method: 'POST', credentials: 'include' }),
      )
    })

    it('returns false when the session cannot be refreshed', async () => {
      mockMiddleware({ '/cydb/auth/refresh': [statusResponse(401)] })

      expect(await refreshSession()).toBe(false)
    })
  })

  describe('refreshAndFetchSession', () => {
    it('returns the renewed session after a successful refresh', async () => {
      const expiresAt = inOneHour()
      mockMiddleware({
        '/cydb/auth/refresh': [statusResponse(204)],
        '/cydb/auth/status': [sessionResponse(expiresAt)],
      })

      const session = await refreshAndFetchSession()

      expect(session?.expiresAt).toBe(expiresAt)
    })

    it('returns null without checking status when the refresh fails', async () => {
      const fetchMock = mockMiddleware({
        '/cydb/auth/refresh': [statusResponse(401)],
      })

      expect(await refreshAndFetchSession()).toBeNull()
      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
  })

  describe('buildLoginUrl', () => {
    it('points at the middleware login with a callback that carries the destination', () => {
      vi.stubEnv('SOCIAL_MIDDLEWARE_URL', `${MIDDLEWARE_URL}/`)

      const loginUrl = new URL(buildLoginUrl('/services?tab=1'))

      expect(`${loginUrl.origin}${loginUrl.pathname}`).toBe(
        `${MIDDLEWARE_URL}/cydb/auth/login`,
      )
      const callbackUrl = new URL(
        loginUrl.searchParams.get('redirect_uri') ?? '',
      )
      expect(callbackUrl.origin).toBe(window.location.origin)
      expect(callbackUrl.pathname).toBe('/auth/callback')
      expect(callbackUrl.searchParams.get('returnTo')).toBe('/services?tab=1')
    })
  })

  describe('buildLogoutUrl', () => {
    it('points at the middleware logout endpoint', () => {
      vi.stubEnv('SOCIAL_MIDDLEWARE_URL', `${MIDDLEWARE_URL}/`)

      expect(buildLogoutUrl()).toBe(`${MIDDLEWARE_URL}/cydb/auth/logout`)
    })

    it('requires the middleware URL to be configured', () => {
      vi.stubEnv('SOCIAL_MIDDLEWARE_URL', '')

      expect(() => buildLogoutUrl()).toThrow('SOCIAL_MIDDLEWARE_URL is not set')
    })
  })
})
