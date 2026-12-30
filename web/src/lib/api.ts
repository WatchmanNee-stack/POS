/** All server calls go through here. The contract is described in docs/api.md. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

let onSignedOut = () => {}
export const whenSignedOut = (handler: () => void) => (onSignedOut = handler)

function xsrfToken(): string | undefined {
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)
  return match ? decodeURIComponent(match[1]) : undefined
}

export async function api<T>(path: string, options: { method?: string; body?: unknown } = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = xsrfToken()
  if (token) headers['X-XSRF-TOKEN'] = token

  let body: BodyInit | undefined
  if (options.body instanceof FormData) body = options.body
  else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }

  let response: Response
  try {
    response = await fetch(`/api${path}`, { method: options.method ?? 'GET', headers, body, credentials: 'same-origin' })
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check the network and try again.')
  }

  if (response.status === 401 && path !== '/login' && path !== '/me') onSignedOut()
  if (!response.ok) {
    const data = await response.json().catch(() => ({}))
    throw new ApiError(response.status, data.message ?? 'Something went wrong. Try again.')
  }
  return (response.status === 204 ? undefined : await response.json()) as T
}
