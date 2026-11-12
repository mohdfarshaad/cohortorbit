import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const PUBLIC_ROUTES = ["/login", "/register", "/landing", "/learn", "/learn/catalog"];

const PROTECTED_ROUTES = ["/learn/courses", "/learn/settings", "/studio"];

const AUTH_COOKIE_NAME = "accessToken";
const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

function matchesRoute(pathname: string, route: string) {
  return pathname === route || pathname.startsWith(`${route}/`);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  const isPublic = PUBLIC_ROUTES.some((route) => matchesRoute(pathname, route));

  const isOrderRoute =
    pathname.startsWith("/learn/catalog/") && pathname.endsWith("/order");
  const isProtected =
    PROTECTED_ROUTES.some((route) => matchesRoute(pathname, route)) ||
    isOrderRoute;

  // Public pages are accessible without authentication.
  if (!token) {
    if (isProtected) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // Validate the existing token.
  let role: string | null = null;
  let isValid = false;

  try {
    if (!BACKEND_API_URL) {
      throw new Error("NEXT_PUBLIC_API_URL is not configured");
    }

    const meResponse = await fetch(`${BACKEND_API_URL}/auth/me`, {
      headers: {
        Cookie: request.headers.get("cookie") || "",
      },
      cache: "no-store",
    });

    if (meResponse.ok) {
      const data = await meResponse.json();
      role = data.data?.role ?? null;
      isValid = true;
    }
  } catch (error) {
    console.error("Token validation failed:", error);
  }

  if (!isValid) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${request.nextUrl.search}`);
    const response = isProtected
      ? NextResponse.redirect(loginUrl)
      : NextResponse.next();

    response.cookies.set(AUTH_COOKIE_NAME, "", {
      maxAge: 0,
      path: "/",
    });

    return response;
  }

  // Redirect authenticated users away from login/register pages.
  if (pathname === "/login" || pathname === "/register") {
    const dashboard = role === "INSTRUCTOR" ? "/studio" : "/learn";

    return NextResponse.redirect(new URL(dashboard, request.url));
  }

  if (
    (matchesRoute(pathname, "/learn/courses") ||
      matchesRoute(pathname, "/learn/settings") ||
      isOrderRoute) &&
    role !== "STUDENT"
  ) {
    return NextResponse.redirect(
      new URL(role === "INSTRUCTOR" ? "/studio" : "/login", request.url),
    );
  }

  // Allow public catalog pages for every visitor, including authenticated users.
  if (isPublic) {
    return NextResponse.next();
  }

  // Enforce role-based access for protected areas.
  if (matchesRoute(pathname, "/learn/settings") && role === "INSTRUCTOR") {
    return NextResponse.redirect(new URL("/studio", request.url));
  }

  if (matchesRoute(pathname, "/studio") && role !== "INSTRUCTOR") {
    return NextResponse.redirect(new URL("/learn", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
