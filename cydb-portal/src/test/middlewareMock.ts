import { vi } from 'vitest'

export const MIDDLEWARE_URL = 'https://middleware.test'

type ResponseFactory = () => Response

/**
 * Replaces global fetch with a fake Social Middleware. Each path gets a queue
 * of responses; the last response repeats once the queue is used up.
 */
export function mockMiddleware(routes: Record<string, ResponseFactory[]>) {
  vi.stubEnv('SOCIAL_MIDDLEWARE_URL', MIDDLEWARE_URL)
  const calls = new Map<string, number>()

  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const path = String(input).replace(MIDDLEWARE_URL, '')
    const responses = routes[path]
    if (!responses) {
      throw new Error(`Unexpected request to ${path}`)
    }
    const callCount = calls.get(path) ?? 0
    calls.set(path, callCount + 1)
    const index = Math.min(callCount, responses.length - 1)
    return responses[index]()
  })

  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function countCalls(
  fetchMock: ReturnType<typeof mockMiddleware>,
  path: string,
): number {
  return fetchMock.mock.calls.filter(
    ([input]) => String(input) === `${MIDDLEWARE_URL}${path}`,
  ).length
}

export function sessionResponse(expiresAt: number): ResponseFactory {
  return () =>
    Response.json({
      user: { id: 'user-1', email: 'user@example.com', name: 'Test User' },
      contactMatched: true,
      expiresAt,
    })
}

export function statusResponse(status: number): ResponseFactory {
  return () => new Response(null, { status })
}

export function inOneHour(): number {
  return Date.now() + 60 * 60 * 1000
}

export function oneMinuteAgo(): number {
  return Date.now() - 60 * 1000
}
