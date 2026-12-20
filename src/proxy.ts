import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js 16 Proxy convention (replaces middleware.ts).
 * Cross-origin Better Auth sessions are verified via credentials-included requests
 * and guarded in route layouts via AuthGuard, while backend authorize() enforces
 * final server-side authorization.
 */
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  response.headers.set("x-pathname", request.nextUrl.pathname);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
