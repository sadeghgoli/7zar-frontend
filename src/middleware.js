import { NextResponse } from "next/server";

const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function sanitizeReferralCode(raw) {
  if (!raw) return "";
  try {
    const decoded = decodeURIComponent(String(raw)).trim();
    return decoded.replace(/[^A-Za-z0-9]/g, "").slice(0, 20).toUpperCase();
  } catch {
    return "";
  }
}

function attachReferralCookie(response, code) {
  if (!code) return response;
  response.cookies.set("referralCode", code, {
    path: "/",
    maxAge: REFERRAL_COOKIE_MAX_AGE,
    sameSite: "lax",
  });
  return response;
}

/**
 * - Protect user panel routes (redirect unauthenticated visitors to login).
 * - Capture referral links (`/ref/<code>`) and `?ref=<code>` automatically:
 *   store the code in a cookie and send the visitor to signup with the code prefilled.
 */
export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Referral link landing: /ref/<code>
  if (pathname === "/ref" || pathname.startsWith("/ref/")) {
    const rawCode =
      pathname === "/ref"
        ? request.nextUrl.searchParams.get("code") || request.nextUrl.searchParams.get("ref") || ""
        : pathname.slice("/ref/".length).split("/")[0];
    const code = sanitizeReferralCode(rawCode);

    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    if (code) url.searchParams.set("ref", code);
    url.searchParams.set("signup", "1");

    const response = NextResponse.redirect(url);
    return attachReferralCookie(response, code);
  }

  // Any page carrying ?ref=CODE (e.g. shared homepage link)
  const queryRef = sanitizeReferralCode(request.nextUrl.searchParams.get("ref"));
  if (queryRef && pathname !== "/login") {
    const response = NextResponse.next();
    return attachReferralCookie(response, queryRef);
  }

  // Login page with ?ref=CODE: persist the code so a later signup still detects it.
  if (pathname === "/login" && queryRef) {
    const response = NextResponse.next();
    return attachReferralCookie(response, queryRef);
  }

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
  matcher: ["/user", "/user/:path*", "/ref", "/ref/:path*", "/login", "/((?!_next/static|_next/image|favicon.ico|api|.*\\..*).*)"],
};
