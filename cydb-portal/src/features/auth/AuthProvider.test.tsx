import { render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from './AuthProvider'
import { useAuth } from './useAuth'
import {
  MIDDLEWARE_URL,
  countCalls,
  inOneHour,
  mockMiddleware,
  oneMinuteAgo,
  sessionResponse,
  statusResponse,
} from '../../test/middlewareMock'

let authFetch: ReturnType<typeof useAuth>['authFetch']

function AuthProbe() {
  const auth = useAuth()
  useEffect(() => {
    authFetch = auth.authFetch
  })
  return <output data-testid="status">{auth.state.status}</output>
}

async function renderWithProvider() {
  render(
    <AuthProvider>
      <AuthProbe />
    </AuthProvider>,
  )
  await vi.waitFor(() =>
    expect(screen.getByTestId('status').textContent).not.toBe('loading'),
  )
}

describe('AuthProvider authFetch', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('calls the middleware with cookies when the session is valid', async () => {
    const fetchMock = mockMiddleware({
      '/cydb/auth/status': [sessionResponse(inOneHour())],
      '/cydb/services': [() => Response.json({ ok: true })],
    })
    await renderWithProvider()

    const response = await authFetch('/cydb/services')

    expect(response.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledWith(
      `${MIDDLEWARE_URL}/cydb/services`,
      expect.objectContaining({ credentials: 'include' }),
    )
    expect(countCalls(fetchMock, '/cydb/auth/refresh')).toBe(0)
  })

  it('refreshes an expired session before calling the middleware', async () => {
    const fetchMock = mockMiddleware({
      '/cydb/auth/status': [
        sessionResponse(oneMinuteAgo()),
        sessionResponse(inOneHour()),
      ],
      '/cydb/auth/refresh': [statusResponse(204)],
      '/cydb/services': [() => Response.json({ ok: true })],
    })
    await renderWithProvider()

    const response = await authFetch('/cydb/services')

    expect(response.status).toBe(200)
    const paths = fetchMock.mock.calls.map(([input]) =>
      String(input).replace(MIDDLEWARE_URL, ''),
    )
    expect(paths.indexOf('/cydb/auth/refresh')).toBeLessThan(
      paths.indexOf('/cydb/services'),
    )
  })

  it('refreshes and retries once when the middleware rejects the session', async () => {
    const fetchMock = mockMiddleware({
      '/cydb/auth/status': [sessionResponse(inOneHour())],
      '/cydb/auth/refresh': [statusResponse(204)],
      '/cydb/services': [
        statusResponse(401),
        () => Response.json({ ok: true }),
      ],
    })
    await renderWithProvider()

    const response = await authFetch('/cydb/services')

    expect(response.status).toBe(200)
    expect(countCalls(fetchMock, '/cydb/auth/refresh')).toBe(1)
    expect(countCalls(fetchMock, '/cydb/services')).toBe(2)
  })

  it('shares one refresh between concurrent requests', async () => {
    const fetchMock = mockMiddleware({
      '/cydb/auth/status': [
        sessionResponse(oneMinuteAgo()),
        sessionResponse(inOneHour()),
      ],
      '/cydb/auth/refresh': [statusResponse(204)],
      '/cydb/services': [() => Response.json({ ok: true })],
    })
    await renderWithProvider()

    await Promise.all([
      authFetch('/cydb/services'),
      authFetch('/cydb/services'),
    ])

    expect(countCalls(fetchMock, '/cydb/auth/refresh')).toBe(1)
  })

  it('returns the 401 and marks the user unauthenticated when the refresh fails', async () => {
    mockMiddleware({
      '/cydb/auth/status': [sessionResponse(inOneHour())],
      '/cydb/auth/refresh': [statusResponse(401)],
      '/cydb/services': [statusResponse(401)],
    })
    await renderWithProvider()

    const response = await authFetch('/cydb/services')

    expect(response.status).toBe(401)
    await vi.waitFor(() =>
      expect(screen.getByTestId('status').textContent).toBe('unauthenticated'),
    )
  })
})

describe('useAuth', () => {
  it('throws when used outside an AuthProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => render(<AuthProbe />)).toThrow(
      'useAuth must be used inside an AuthProvider',
    )

    vi.restoreAllMocks()
  })
})
