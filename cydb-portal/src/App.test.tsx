import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from './App'
import { startLogin, startLogout } from './features/auth/authApi'
import { AuthProvider } from './features/auth/AuthProvider'
import {
  countCalls,
  inOneHour,
  mockMiddleware,
  oneMinuteAgo,
  sessionResponse,
  statusResponse,
} from './test/middlewareMock'

vi.mock('./features/auth/authApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./features/auth/authApi')>()),
  startLogin: vi.fn(),
  startLogout: vi.fn(),
}))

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
const exploreHeading = { name: 'Explore programs' }

describe('App routing', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.mocked(startLogin).mockClear()
    vi.mocked(startLogout).mockClear()
  })

  describe('authenticated pages', () => {
    it('shows the page when the session is valid', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

      renderApp('/services')

      expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
    })

    it('redirects to the login page with the requested destination when there is no session', async () => {
      mockMiddleware({
        '/cydb/auth/status': [statusResponse(401)],
        '/cydb/auth/refresh': [statusResponse(401)],
      })

      renderApp('/services?tab=2')

      expect(await screen.findByRole('heading', loginHeading)).toBeTruthy()
      expect(screen.getByTestId('location').textContent).toBe(
        `/login?returnTo=${encodeURIComponent('/services?tab=2')}`,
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

      renderApp('/services')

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

      renderApp('/services')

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

      renderApp('/services')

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
      expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull()
    })

    it('shows the landing page with a session', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

      renderApp('/login')

      expect(await screen.findByRole('heading', loginHeading)).toBeTruthy()
      expect(await screen.findByRole('button', { name: 'Menu' })).toBeTruthy()
    })

    it('shows session navigation and logs out from the user menu', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })
      renderApp('/login')

      const menuButton = await screen.findByRole('button', { name: 'Menu' })
      expect(menuButton.querySelector('.page-layout__menu-icon')).toBeTruthy()

      await userEvent.click(menuButton)

      expect(menuButton.querySelector('.page-layout__menu-icon')).toBeNull()
      expect(
        screen.getByRole('menuitem', { name: 'Explore services' }),
      ).toBeTruthy()
      const supportLink = screen.getByRole('menuitem', {
        name: /Contact support/,
      })
      expect(supportLink.getAttribute('href')).toBe(
        'https://www2.gov.bc.ca/gov/content/home/get-help-with-government-services',
      )
      expect(screen.getByText('Test User')).toBeTruthy()

      await userEvent.click(
        screen.getByRole('menuitem', { name: /Test User.*Log out/ }),
      )

      expect(startLogout).toHaveBeenCalledOnce()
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
        `/auth/callback?returnTo=${encodeURIComponent('/services?tab=2')}`,
      )

      expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
      expect(screen.getByTestId('location').textContent).toBe('/services?tab=2')
    })

    it('forwards to explore services when the requested page is not allowed', async () => {
      mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

      renderApp(
        `/auth/callback?returnTo=${encodeURIComponent('https://evil.example/')}`,
      )

      expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
      expect(screen.getByTestId('location').textContent).toBe('/services')
    })

    it('preserves the requested destination when no session was created', async () => {
      mockMiddleware({
        '/cydb/auth/status': [statusResponse(401)],
        '/cydb/auth/refresh': [statusResponse(401)],
      })

      const returnTo = '/services?tab=2&filter=a%20b#details'
      renderApp(`/auth/callback?returnTo=${encodeURIComponent(returnTo)}`)

      expect(await screen.findByText('We couldn’t log you in')).toBeTruthy()
      const loginUrl = new URL(
        screen.getByTestId('location').textContent!,
        window.location.origin,
      )
      expect(loginUrl.searchParams.get('error')).toBe('session_not_found')
      expect(loginUrl.searchParams.get('returnTo')).toBe(returnTo)

      await userEvent.click(
        screen.getByRole('button', { name: 'Log in with BC Services Card' }),
      )
      expect(startLogin).toHaveBeenCalledWith(returnTo)
    })

    it('returns to login without a destination when none was requested', async () => {
      mockMiddleware({
        '/cydb/auth/status': [statusResponse(401)],
        '/cydb/auth/refresh': [statusResponse(401)],
      })

      renderApp('/auth/callback')

      expect(await screen.findByText('We couldn’t log you in')).toBeTruthy()
      expect(screen.getByTestId('location').textContent).toBe(
        '/login?error=session_not_found',
      )
      await userEvent.click(
        screen.getByRole('button', { name: 'Log in with BC Services Card' }),
      )
      expect(startLogin).toHaveBeenCalledWith('/services')
    })
  })

  it('sends unknown pages to explore services', async () => {
    mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })

    renderApp('/no-such-page')

    expect(await screen.findByRole('heading', exploreHeading)).toBeTruthy()
  })
})
