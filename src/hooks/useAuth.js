"use client";
import { useEffect, useState } from "react";

export function readAuth() {
  if (typeof document === "undefined") return false;
  try {
    const m = document.cookie.match(/(?:^|;\s*)userToken=([^;]+)/);
    return Boolean(m && m[1]);
  } catch {
    return false;
  }
}

/** Tracks whether a user is logged in (JWT cookie `userToken`). */
export function useAuth() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const check = () => setLoggedIn(readAuth());
    check();
    window.addEventListener("storage", check);
    window.addEventListener("focus", check);
    window.addEventListener("sz-auth", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.removeEventListener("storage", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("sz-auth", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  return loggedIn;
}

export function tradeHref(loggedIn) {
  return loggedIn ? "/user/trade" : "/login?next=/user/trade";
}

export function panelHref(loggedIn) {
  return loggedIn ? "/user" : "/login";
}
