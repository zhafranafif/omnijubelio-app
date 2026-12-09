import { getToken } from "@/lib/session";
import { verifySessionToken } from "@/lib/auth";
import { NextRequest } from "next/server";

async function handler(req: NextRequest) {
  const isAuthRoute =
    req.nextUrl.pathname === "/api/auth/login" ||
    req.nextUrl.pathname === "/api/auth/register";
  const token = isAuthRoute ? undefined : await getToken();
  const session = isAuthRoute ? null : await verifySessionToken(token);
  if (!isAuthRoute && !session) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  const url = `${process.env.API_URL}${req.nextUrl.pathname}${req.nextUrl.search}`;
  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const body = hasBody ? await req.text() : "";

  try {
    const upstream = await fetch(url, {
      method: req.method,
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body || undefined,
    });

    return new Response(upstream.status === 204 ? null : upstream.body, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("Content-Type") ?? "application/json" },
    });
  } catch {
    return Response.json({ message: "API is unreachable" }, { status: 502 });
  }
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };