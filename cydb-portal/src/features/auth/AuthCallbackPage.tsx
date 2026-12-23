import { Navigate, useSearchParams } from 'react-router'
import { LOGIN_PATH } from '../../routePaths'
import { getSafeReturnTo } from './returnTo'
import { SessionCheckMessage } from './SessionCheckMessage'
import { useAuth } from './useAuth'

/**
 * The middleware redirects here after a login attempt. Once the session is
 * confirmed, the user is forwarded to the page they originally requested.
 */
export function AuthCallbackPage() {
  const { state } = useAuth()
  const [searchParams] = useSearchParams()

  if (state.status === 'loading') {
    return <SessionCheckMessage />
  }

  if (state.status === 'unauthenticated') {
    const loginSearch = new URLSearchParams({ error: 'session_not_found' })
    const returnTo = searchParams.get('returnTo')
    if (returnTo !== null) {
      loginSearch.set('returnTo', returnTo)
    }
    return <Navigate to={`${LOGIN_PATH}?${loginSearch}`} replace />
  }

  return <Navigate to={getSafeReturnTo(searchParams.get('returnTo'))} replace />
}
