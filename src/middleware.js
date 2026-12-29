import { NextResponse } from "next/server";

const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const AUTH_COOKIE_NAME = "userToken";
const AUTH_CHECK_TIMEOUT_MS = 6000;

function getBackendUrl() {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000").replace(/\/$/, "");
}

function authCookieOptions(request) {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  const secure = request.nextUrl.protocol === "https:" || forwardedProto === "https";
  return {
    path: "/",
    sameSite: "lax",
    secure,
  };
}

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

function redirectToLogin(request, { nextPath, expired = false, clearCookie = false } = {}) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  if (nextPath && nextPath.startsWith("/user")) {
    url.searchParams.set("next", nextPath);
  }
  if (expired) {
    url.searchParams.set("expired", "1");
  }
  const response = NextResponse.redirect(url);
  if (clearCookie) {
    response.cookies.set(AUTH_COOKIE_NAME, "", {
      ...authCookieOptions(request),
      maxAge: 0,
    });
  }
  return response;
}

/**
 * Quick local sanity check before asking the backend.
 * Rejects malformed tokens, tokens without a subject and already-expired JWTs.
 */
function isJwtUsable(token) {
  try {
    const parts = String(token || "").split(".");
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return false;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const payload = JSON.parse(atob(padded));
    if (!payload || typeof payload !== "object" || !payload.sub) return false;
    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now() + 1000) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Validate the session against the backend (signature, expiry, user existence/status).
 * Returns:
 *  - "valid"       → session is usable
 *  - "invalid"     → token rejected (expired, revoked, user inactive, malformed)
 *  - "unavailable" → backend could not be reached / unexpected server error
 */
async function verifySessionToken(token) {
  if (!isJwtUsable(token)) return "invalid";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), AUTH_CHECK_TIMEOUT_MS);
  try {
    const res = await fetch(`${getBackendUrl()}/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
      signal: controller.signal,
    });

    if (res.ok) {
      const data = await res.json().catch(() => null);
      return data && data.success !== false ? "valid" : "invalid";
    }
    if (res.status === 401 || res.status === 403) return "invalid";
    return "unavailable";
  } catch {
    return "unavailable";
  } finally {
    clearTimeout(timer);
  }
}

/**
 * - Protect user panel routes: session cookie must exist AND be valid on the server.
 *   Invalid/expired sessions are cleared and redirected to /login with a notice.
 * - Logged-in users visiting /login are sent to their panel.
 * - Capture referral links (`/ref/<code>`) and `?ref=<code>` automatically.
 */
export async function middleware(request) {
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

  const queryRef = sanitizeReferralCode(request.nextUrl.searchParams.get("ref"));
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;

  // ---------- User panel protection ----------
  if (pathname === "/user" || pathname.startsWith("/user/")) {
    if (!token) {
      const response = redirectToLogin(request, { nextPath: pathname });
      return attachReferralCookie(response, queryRef);
    }

    const status = await verifySessionToken(token);

    if (status === "valid") {
      const response = NextResponse.next();
      return attachReferralCookie(response, queryRef);
    }

    const response = redirectToLogin(request, {
      nextPath: pathname,
      expired: status === "invalid",
      clearCookie: status === "invalid",
    });
    return attachReferralCookie(response, queryRef);
  }

  // ---------- Login page ----------
  if (pathname === "/login") {
    if (token) {
      const status = await verifySessionToken(token);

      // Already authenticated: no need to show the login form again.
      if (status === "valid") {
        const nextParam = request.nextUrl.searchParams.get("next") || "";
        const safeNext =
          nextParam.startsWith("/user") && !nextParam.startsWith("//") ? nextParam : "/user";
        const response = NextResponse.redirect(new URL(safeNext, request.url));
        return attachReferralCookie(response, queryRef);
      }

      // Stale/invalid token on the login page: remove it so the user can sign in cleanly.
      if (status === "invalid") {
        const response = NextResponse.next();
        response.cookies.set(AUTH_COOKIE_NAME, "", {
          ...authCookieOptions(request),
          maxAge: 0,
        });
        return attachReferralCookie(response, queryRef);
      }
    }

    const response = NextResponse.next();
    return attachReferralCookie(response, queryRef);
  }

  // Any other page carrying ?ref=CODE: persist the code for later signup.
  const response = NextResponse.next();
  return attachReferralCookie(response, queryRef);
}

export const config = {
  matcher: ["/user", "/user/:path*", "/ref", "/ref/:path*", "/login", "/((?!_next/static|_next/image|favicon.ico|api|.*\\..*).*)"],
};
