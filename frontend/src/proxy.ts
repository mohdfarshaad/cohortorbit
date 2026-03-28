import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const PUBLIC_ROUTES = ["/login", "/register", "/landing"];
const PROTECTED_ROUTES = ["/learn", "/studio"];

const AUTH_COOKIE_NAME = "accessToken";
const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  const isPublic = PUBLIC_ROUTES.includes(pathname);
  const isProtected = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route),
  );

  // No token on protected route → redirect to login
  if (isProtected && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // If token exists, validate it
  if (token) {
    let role: string | null = null;
    let isValid = false;

    try {
      // Call the backend's /auth/me endpoint, forwarding the cookie
      const meResponse = await fetch(`${BACKEND_API_URL}/auth/me`, {
        headers: {
          Cookie: request.headers.get("cookie") || "",
        },
      });

      if (meResponse.ok) {
        const data = await meResponse.json();
        // Adjust this based on your actual response structure
        // Your backend returns: { statusCode: 200, data: { role: ... } }
        role = data.data?.role;
        isValid = true;
      }
    } catch (err) {
      console.error("Token validation failed:", err);
    }

    if (!isValid) {
      // Token invalid – clear the cookie and redirect to login
      const response = NextResponse.redirect(new URL("/login", request.url));
      response.cookies.set(AUTH_COOKIE_NAME, "", { maxAge: -1, path: "/" });
      return response;
    }

    // If on a public route, redirect to the correct dashboard
    if (isPublic) {
      const dashboard = role === "INSTRUCTOR" ? "/studio" : "/learn";
      return NextResponse.redirect(new URL(dashboard, request.url));
    }

    // Prevent role mismatch (optional but recommended)
    if (pathname.startsWith("/learn") && role === "INSTRUCTOR") {
      return NextResponse.redirect(new URL("/studio", request.url));
    }
    if (pathname.startsWith("/studio") && role !== "INSTRUCTOR") {
      return NextResponse.redirect(new URL("/learn", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
