export const LOGIN_PATH = '/login'
export const AUTH_CALLBACK_PATH = '/auth/callback'
export const SERVICES_PATH = '/services'

// Route patterns that require a valid session. Used to decide which
// destinations a user may be returned to after logging in.
export const AUTHENTICATED_PATHS = [SERVICES_PATH]
