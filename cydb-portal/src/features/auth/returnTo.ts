import { matchPath } from 'react-router'
import { AUTHENTICATED_PATHS, SERVICES_PATH } from '../../routePaths'

/**
 * Returns the in-portal destination a user may be sent to after logging in.
 * Anything that is not a known authenticated page on this origin falls back
 * to the explore services page, which also prevents open redirects.
 */
export function getSafeReturnTo(value: string | null): string {
  if (!value) {
    return SERVICES_PATH
  }

  let url: URL
  try {
    url = new URL(value, window.location.origin)
  } catch {
    return SERVICES_PATH
  }

  if (url.origin !== window.location.origin) {
    return SERVICES_PATH
  }

  const isAuthenticatedPage = AUTHENTICATED_PATHS.some(
    (pattern) => matchPath(pattern, url.pathname) !== null,
  )
  if (!isAuthenticatedPage) {
    return SERVICES_PATH
  }

  return `${url.pathname}${url.search}${url.hash}`
}
