import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  fetchSessionStatus,
  middlewareFetch,
  refreshAndFetchSession,
  type Session,
} from './authApi'
import { AuthContext, type AuthState } from './AuthContext'

// Refresh slightly before the real expiry so in-flight requests don't race it.
const EXPIRY_MARGIN_MS = 30_000

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({ status: 'loading' })
  // Refs keep the latest session available to async callbacks without stale closures.
  const sessionRef = useRef<Session | null>(null)
  const pendingRefreshRef = useRef<Promise<boolean> | null>(null)

  const applySession = useCallback((session: Session | null) => {
    sessionRef.current = session
    if (session === null) {
      setState({ status: 'unauthenticated' })
    } else {
      setState({ status: 'authenticated', session })
    }
  }, [])

  // Concurrent callers share one refresh request.
  const refresh = useCallback((): Promise<boolean> => {
    if (pendingRefreshRef.current === null) {
      pendingRefreshRef.current = refreshAndFetchSession()
        .then((session) => {
          applySession(session)
          return session !== null
        })
        .finally(() => {
          pendingRefreshRef.current = null
        })
    }
    return pendingRefreshRef.current
  }, [applySession])

  const ensureValidSession = useCallback(async (): Promise<boolean> => {
    const session = sessionRef.current
    if (session !== null && session.expiresAt - EXPIRY_MARGIN_MS > Date.now()) {
      return true
    }
    return refresh()
  }, [refresh])

  const authFetch = useCallback(
    async (path: string, init?: RequestInit): Promise<Response> => {
      await ensureValidSession()
      const response = await middlewareFetch(path, init)
      if (response.status !== 401) {
        return response
      }
      const isRefreshed = await refresh()
      if (!isRefreshed) {
        return response
      }
      return middlewareFetch(path, init)
    },
    [ensureValidSession, refresh],
  )

  useEffect(() => {
    void fetchSessionStatus().then((session) => {
      if (session === null) {
        // The session may only have expired, so try to renew it before giving up.
        return refresh()
      }
      applySession(session)
      return true
    })
  }, [applySession, refresh])

  return (
    <AuthContext value={{ state, ensureValidSession, authFetch }}>
      {children}
    </AuthContext>
  )
}
