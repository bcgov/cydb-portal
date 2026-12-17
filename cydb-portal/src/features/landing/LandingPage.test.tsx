import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { startLogin } from '../auth/authApi'
import { AuthProvider } from '../auth/AuthProvider'
import { LandingPage } from './LandingPage'
import {
  inOneHour,
  mockMiddleware,
  sessionResponse,
  statusResponse,
} from '../../test/middlewareMock'

vi.mock('../auth/authApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../auth/authApi')>()),
  startLogin: vi.fn(),
}))

function renderLandingPage(initialPath = '/login') {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LandingPage />} />
          <Route
            path="/explore-services"
            element={<h1>Explore services stub</h1>}
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

function mockNoSession() {
  mockMiddleware({
    '/cydb/auth/status': [statusResponse(401)],
    '/cydb/auth/refresh': [statusResponse(401)],
  })
}

async function findEnabledLoginButton() {
  const button = await screen.findByRole('button', {
    name: 'Log in with BC Services Card',
  })
  await vi.waitFor(() =>
    expect(button.getAttribute('aria-disabled')).toBeNull(),
  )
  return button
}

describe('LandingPage', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.mocked(startLogin).mockClear()
  })

  it('shows the content from the mockup', async () => {
    mockNoSession()

    renderLandingPage()

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Support for children and youth with support needs',
      }),
    ).toBeTruthy()
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual([
      'Children and Youth Disability Benefit',
      'Autism Funding',
      'At Home Program Medical Benefits',
    ])
    expect(
      screen.getByRole('link', {
        name: 'Set up your BC Services Card account',
      }),
    ).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Contact support' })).toBeTruthy()
    expect(screen.queryByText('We couldn’t log you in')).toBeNull()
  })

  it('starts the login flow when the user is not logged in', async () => {
    mockNoSession()
    renderLandingPage()

    await userEvent.click(await findEnabledLoginButton())

    expect(startLogin).toHaveBeenCalledWith('/explore-services')
  })

  it('passes the requested destination to the login flow', async () => {
    mockNoSession()
    renderLandingPage(
      `/login?returnTo=${encodeURIComponent('/explore-services?tab=2')}`,
    )

    await userEvent.click(await findEnabledLoginButton())

    expect(startLogin).toHaveBeenCalledWith('/explore-services?tab=2')
  })

  it('does not pass a disallowed destination to the login flow', async () => {
    mockNoSession()
    renderLandingPage(
      `/login?returnTo=${encodeURIComponent('https://evil.example/')}`,
    )

    await userEvent.click(await findEnabledLoginButton())

    expect(startLogin).toHaveBeenCalledWith('/explore-services')
  })

  it('forwards an already logged in user to explore services without logging in again', async () => {
    mockMiddleware({ '/cydb/auth/status': [sessionResponse(inOneHour())] })
    renderLandingPage()

    await userEvent.click(await findEnabledLoginButton())

    expect(
      await screen.findByRole('heading', { name: 'Explore services stub' }),
    ).toBeTruthy()
    expect(startLogin).not.toHaveBeenCalled()
  })

  it('shows an error when the middleware reports a failed login', async () => {
    mockNoSession()

    renderLandingPage('/login?error=auth_processing_failed')

    expect(await screen.findByText('We couldn’t log you in')).toBeTruthy()
  })
})
