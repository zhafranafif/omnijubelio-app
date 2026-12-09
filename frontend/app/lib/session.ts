import "server-only";
import { cookies } from "next/headers";

const COOKIE = "session";

export async function setSession(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });
}

export async function getToken() {
  return (await cookies()).get(COOKIE)?.value;
}

export async function clearSession() {
  (await cookies()).delete(COOKIE);
}