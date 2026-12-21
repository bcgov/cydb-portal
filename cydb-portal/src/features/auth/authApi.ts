import { getSocialMiddlewareUrl } from '../../config/env'
import { AUTH_CALLBACK_PATH } from '../../routePaths'

export interface SessionUser {
  id: string
  email: string
  name: string
}

export interface Session {
  user: SessionUser
  contactMatched: boolean
  /** Session expiry as milliseconds since the Unix epoch */
  expiresAt: number
}

/** Calls the Social Middleware, sending the HttpOnly session cookie along. */
export function middlewareFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  return fetch(`${getSocialMiddlewareUrl()}${path}`, {
    ...init,
    credentials: 'include',
  })
}

/** Returns the current session, or null when there is no valid session. */
export async function fetchSessionStatus(): Promise<Session | null> {
  try {
    const response = await middlewareFetch('/cydb/auth/status')
    if (!response.ok) {
      return null
    }
    return toSession(await response.json())
  } catch {
    return null
  }
}

/** Asks the middleware to renew the session cookie. Returns true on success. */
export async function refreshSession(): Promise<boolean> {
  try {
    const response = await middlewareFetch('/cydb/auth/refresh', {
      method: 'POST',
    })
    return response.ok
  } catch {
    return false
  }
}

/** Refreshes the session and returns the renewed session, or null if it could not be renewed. */
export async function refreshAndFetchSession(): Promise<Session | null> {
  const isRefreshed = await refreshSession()
  if (!isRefreshed) {
    return null
  }
  return fetchSessionStatus()
}

/**
 * Builds the middleware login URL. After logging in, the middleware sends the
 * user to the portal's callback page, which forwards them to `returnTo`.
 */
export function buildLoginUrl(returnTo: string): string {
  const callbackUrl = new URL(AUTH_CALLBACK_PATH, window.location.origin)
  callbackUrl.searchParams.set('returnTo', returnTo)

  const loginUrl = new URL(`${getSocialMiddlewareUrl()}/cydb/auth/login`)
  loginUrl.searchParams.set('redirect_uri', callbackUrl.toString())
  return loginUrl.toString()
}

/** Leaves the portal to start the BC Services Card login flow. */
export function startLogin(returnTo: string): void {
  window.location.assign(buildLoginUrl(returnTo))
}

export function buildLogoutUrl(): string {
  return `${getSocialMiddlewareUrl()}/cydb/auth/logout`
}

/** Leaves the portal and asks the Social Middleware to end the session. */
export function startLogout(): void {
  window.location.assign(buildLogoutUrl())
}

function toSession(body: unknown): Session | null {
  if (
    !isRecord(body) ||
    !isRecord(body.user) ||
    typeof body.expiresAt !== 'number'
  ) {
    return null
  }
  const { id, email, name } = body.user
  if (
    typeof id !== 'string' ||
    typeof email !== 'string' ||
    typeof name !== 'string'
  ) {
    return null
  }
  return {
    user: { id, email, name },
    contactMatched: body.contactMatched === true,
    expiresAt: body.expiresAt,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
