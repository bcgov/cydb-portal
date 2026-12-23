export function getSocialMiddlewareUrl(): string {
  const value = import.meta.env.SOCIAL_MIDDLEWARE_URL
  if (!value) {
    throw new Error('SOCIAL_MIDDLEWARE_URL is not set. See .env.example.')
  }
  return value.replace(/\/+$/, '')
}
