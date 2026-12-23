import { createContext } from 'react'
import type { Session } from './authApi'

export type AuthState =
  | { status: 'loading' }
  | { status: 'authenticated'; session: Session }
  | { status: 'unauthenticated' }

export interface AuthContextValue {
  state: AuthState
  /** Refreshes the session if it has expired. Resolves to false if there is no valid session. */
  ensureValidSession: () => Promise<boolean>
  /**
   * Calls the Social Middleware with the user's session. An expired session is
   * refreshed before the call, and a 401 response is retried once after refreshing.
   */
  authFetch: (path: string, init?: RequestInit) => Promise<Response>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
