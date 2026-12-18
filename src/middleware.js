import { NextResponse } from "next/server";

/**
 * Protect user panel routes.
 * Unauthenticated visitors are redirected to the login page with a `next` param.
 */
export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/user")) {
    const token = request.cookies.get("userToken")?.value;
    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.search = "";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/user", "/user/:path*"],
};
