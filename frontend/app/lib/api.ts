import "server-only";
import { getToken } from "./session";
import { verifySessionToken } from "./auth";

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const isAuthRoute = path === "/api/auth/login" || path === "/api/auth/register";
  let authorization: string | undefined;

  if (!isAuthRoute) {
    const token = await getToken();
    if (!await verifySessionToken(token)) {
      throw new Error("Unauthorized");
    }
    authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${process.env.API_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(authorization ? { Authorization: authorization } : {}),
      ...init.headers,
    },
  });
  const body = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message ?? `Request failed (${res.status})`);
  return body as T;
}