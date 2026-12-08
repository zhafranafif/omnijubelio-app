import 'server-only'

export class ApiError extends Error {
    constructor(public status: number, message: string){
        super(message)
    }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
    const apiUrl = process.env.API_URL;
    if (!apiUrl) {
        throw new ApiError(500, "API_URL is not configured.");
    }

    const res = await fetch(`${apiUrl}${path}`, {
        ...init,
        headers: {
            ...(init.body ? { 'Content-Type': 'application/json' } : {}),
            ...init.headers
        }
    })

    if (!res.ok){
        const body = await res.json().catch(() => null)
        throw new ApiError(res.status, body?.message ?? 'Request Failed')
    }

    if (res.status === 204) return {} as T;

    return res.json() as Promise<T>
}

export const api = {
  get: <T>(endpoint: string, options?: RequestInit) =>
    apiFetch<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, body: unknown, options?: RequestInit) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify(body),
    }),

  put: <T>(endpoint: string, body: unknown, options?: RequestInit) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(body),
    }),

  patch: <T>(endpoint: string, body: unknown, options?: RequestInit) =>
    apiFetch<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: JSON.stringify(body),
    }),

  delete: <T>(endpoint: string, options?: RequestInit) =>
    apiFetch<T>(endpoint, { ...options, method: 'DELETE' }),
}