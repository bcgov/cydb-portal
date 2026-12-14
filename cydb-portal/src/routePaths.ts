export const LOGIN_PATH = '/login'
export const AUTH_CALLBACK_PATH = '/auth/callback'
export const EXPLORE_SERVICES_PATH = '/explore-services'

// Route patterns that require a valid session. Used to decide which
// destinations a user may be returned to after logging in.
export const AUTHENTICATED_PATHS = [EXPLORE_SERVICES_PATH]
