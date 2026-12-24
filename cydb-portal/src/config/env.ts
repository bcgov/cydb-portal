export function getSocialMiddlewareUrl(): string {
  const value =
    window.__APP_CONFIG__?.SOCIAL_MIDDLEWARE_URL ??
    import.meta.env.SOCIAL_MIDDLEWARE_URL
  if (!value) {
    throw new Error('SOCIAL_MIDDLEWARE_URL is not set. See .env.example.')
  }
  return value.replace(/\/+$/, '')
}
