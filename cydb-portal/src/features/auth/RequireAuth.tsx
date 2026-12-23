import { useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { LOGIN_PATH } from '../../routePaths'
import { SessionCheckMessage } from './SessionCheckMessage'
import { useAuth } from './useAuth'

/**
 * Layout route for pages that need a valid session. Unauthenticated users are
 * sent to the login page with their requested destination preserved. Expired
 * sessions are refreshed in place so the page (and any unsaved work) stays put.
 */
export function RequireAuth() {
  const { state, ensureValidSession } = useAuth()
  const location = useLocation()
  const isAuthenticated = state.status === 'authenticated'

  useEffect(() => {
    if (isAuthenticated) {
      void ensureValidSession()
    }
  }, [isAuthenticated, ensureValidSession, location.key])

  if (state.status === 'loading') {
    return <SessionCheckMessage />
  }

  if (state.status === 'unauthenticated') {
    const returnTo = `${location.pathname}${location.search}${location.hash}`
    const loginSearch = new URLSearchParams({ returnTo }).toString()
    return <Navigate to={`${LOGIN_PATH}?${loginSearch}`} replace />
  }

  return <Outlet />
}
