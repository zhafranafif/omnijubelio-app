import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "./app/lib/auth";

const PUBLIC = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("session")?.value;
  const session = await verifySessionToken(token);

  if (PUBLIC.includes(pathname) && session) {
    return NextResponse.redirect(new URL("/products", request.url));
  }

  if (!PUBLIC.includes(pathname) && !session) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    if (token) response.cookies.delete("session");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
