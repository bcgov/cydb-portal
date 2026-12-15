import { render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from './App'
import { AuthProvider } from './features/auth/AuthProvider'
import {
  countCalls,
  inOneHour,
  mockMiddleware,
  oneMinuteAgo,
  sessionResponse,
  statusResponse,
} from './test/middlewareMock'

function LocationProbe() {
  const location = useLocation()
  return (
    <output data-testid="location">{`${location.pathname}${location.search}`}</output>
  )
}

function renderApp(initialPath: string) {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <AppRoutes />
        <LocationProbe />
      </AuthProvider>
    </MemoryRouter>,
  )
}

const loginHeading = {
  name: 'Support for children and youth with support needs',
}
const exploreHeading = { name: 'Explore services' }

describe('App routing', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  describe('authenticated pages', () => {
    it('shows the page when the session is valid', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

      renderApp('/explore-services')

      expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
    })

    it('redirects to the login page with the requested destination when there is no session', async () => {
      mockMiddleware({
        '/cydb/auth/status': [statusResponse(401)],
        '/cydb/auth/refresh': [statusResponse(401)],
      })

      renderApp('/explore-services?tab=2')

      expect(await screen.findByRole('heading', loginHeading)).toBeTruthy()
      expect(screen.getByTestId('location').textContent).toBe(
        `/login?returnTo=${encodeURIComponent('/explore-services?tab=2')}`,
      )
    })

    it('refreshes an expired session on load instead of redirecting to login', async () => {
      const fetchMock = mockMiddleware({
        '/cydb/auth/status': [
          statusResponse(401),
          sessionResponse(inOneHour()),
        ],
        '/cydb/auth/refresh': [statusResponse(204)],
      })

      renderApp('/explore-services')

      expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
      expect(countCalls(fetchMock, '/cydb/auth/refresh')).toBe(1)
    })

    it('refreshes a session that expired while the user was away, keeping the page', async () => {
      const fetchMock = mockMiddleware({
        '/cydb/auth/status': [
          sessionResponse(oneMinuteAgo()),
          sessionResponse(inOneHour()),
        ],
        '/cydb/auth/refresh': [statusResponse(204)],
      })

      renderApp('/explore-services')

      expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
      await vi.waitFor(() =>
        expect(countCalls(fetchMock, '/cydb/auth/refresh')).toBe(1),
      )
      expect(screen.getByRole('heading', exploreHeading)).toBeTruthy()
    })

    it('redirects to login when an expired session cannot be refreshed', async () => {
      mockMiddleware({
        '/cydb/auth/status': [sessionResponse(oneMinuteAgo())],
        '/cydb/auth/refresh': [statusResponse(401)],
      })

      renderApp('/explore-services')

      expect(await screen.findByRole('heading', loginHeading)).toBeTruthy()
    })
  })

  describe('unauthenticated pages', () => {
    it('shows the landing page without a session', async () => {
      mockMiddleware({
        '/cydb/auth/status': [statusResponse(401)],
        '/cydb/auth/refresh': [statusResponse(401)],
      })

      renderApp('/login')

      expect(await screen.findByRole('heading', loginHeading)).toBeTruthy()
    })

    it('shows the landing page with a session', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

      renderApp('/login')

      expect(await screen.findByRole('heading', loginHeading)).toBeTruthy()
    })

    it('sends the site root to the landing page', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

      renderApp('/')

      expect(await screen.findByRole('heading', loginHeading)).toBeTruthy()
    })
  })

  describe('login callback', () => {
    it('forwards to the originally requested page after login', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

      renderApp(
        `/auth/callback?returnTo=${encodeURIComponent('/explore-services?tab=2')}`,
      )

      expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
      expect(screen.getByTestId('location').textContent).toBe(
        '/explore-services?tab=2',
      )
    })

    it('forwards to explore services when the requested page is not allowed', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

      renderApp(
        `/auth/callback?returnTo=${encodeURIComponent('https://evil.example/')}`,
      )

      expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
      expect(screen.getByTestId('location').textContent).toBe(
        '/explore-services',
      )
    })

    it('returns to the login page with an error when no session was created', async () => {
      mockMiddleware({
        '/cydb/auth/status': [statusResponse(401)],
        '/cydb/auth/refresh': [statusResponse(401)],
      })

      renderApp('/auth/callback?returnTo=%2Fexplore-services')

      expect(await screen.findByText('We couldn’t log you in')).toBeTruthy()
    })
  })

  it('sends unknown pages to explore services', async () => {
    mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

    renderApp('/no-such-page')

    expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
  })
})
