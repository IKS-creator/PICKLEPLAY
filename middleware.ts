import { NextRequest, NextResponse } from "next/server";

// Роуты, требующие авторизации
const PROTECTED_ROUTES = ["/games/new", "/settings", "/profile/complete", "/profile"];

/**
 * Middleware: читает cookie pp_profile_id.
 * Если cookie отсутствует — редиректит на /auth с returnUrl.
 */
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtected = PROTECTED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + "/")
  );

  if (!isProtected) return NextResponse.next();

  const profileId = request.cookies.get("pp_profile_id")?.value;

  if (!profileId) {
    const loginUrl = new URL("/auth", request.url);
    loginUrl.searchParams.set("returnUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Не применять к статике и API Next.js
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};
