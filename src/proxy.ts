import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const locales = ["ar", "en"];
const defaultLocale = "ar";

/**
 * Locale redirects and the request language signal used by the root document.
 * Proxy replaces the deprecated Next.js middleware convention in Next.js 16.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/api") ||
    pathname.startsWith("/ssh") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/assets") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );

  if (pathnameHasLocale) {
    const locale = pathname.startsWith("/en") ? "en" : "ar";
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-portfolio-locale", locale);
    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  const savedLocale = request.cookies.get("portfolio_lang")?.value;
  const locale = savedLocale && locales.includes(savedLocale) ? savedLocale : defaultLocale;
  const newPath = pathname === "/" ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(new URL(newPath, request.url));
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|assets|favicon.ico|icon.svg|admin).*)"],
};
