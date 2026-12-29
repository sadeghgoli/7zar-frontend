"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/sunzar/Icons";
import { panelHref, tradeHref, useAuth } from "@/hooks/useAuth";

/**
 * Mobile-only app-style bottom navigation.
 * Visual order (RTL): خانه | بازار | خرید و فروش (center yellow) | کیف پول | حساب کاربری
 */
export default function MobileBottomNav() {
  const pathname = usePathname() || "/";
  const loggedIn = useAuth();

  const isHome = pathname === "/";
  const isMarket = pathname === "/gold-price" || pathname.startsWith("/gold-price/");
  const isTrade = pathname === "/user/trade" || pathname.startsWith("/user/trade/");
  const isWallet = pathname === "/user/wallet" || pathname.startsWith("/user/wallet/");
  const isAccount =
    (pathname === "/user" ||
      (pathname.startsWith("/user/") && !isTrade && !isWallet)) ||
    pathname === "/login";

  const itemClass = (active) => `sz-bnav-item${active ? " is-active" : ""}`;
  const accountHref = loggedIn ? panelHref(true) : "/login?next=/user";

  return (
    <nav className="sz-bnav" aria-label="دسترسی سریع موبایل">
      <Link href="/" className={itemClass(isHome)} aria-current={isHome ? "page" : undefined}>
        <span className="sz-bnav-ic">
          <Icon name="home" />
        </span>
        <span className="sz-bnav-lbl">خانه</span>
      </Link>

      <Link
        href="/gold-price"
        className={itemClass(isMarket)}
        aria-current={isMarket ? "page" : undefined}
      >
        <span className="sz-bnav-ic">
          <Icon name="trend" />
        </span>
        <span className="sz-bnav-lbl">بازار</span>
      </Link>

      <Link
        href={tradeHref(loggedIn)}
        className={`sz-bnav-item sz-bnav-center${isTrade ? " is-active" : ""}`}
        aria-current={isTrade ? "page" : undefined}
        aria-label="خرید و فروش طلا"
      >
        <span className="sz-bnav-fab">
          <Icon name="swap" />
        </span>
        <span className="sz-bnav-lbl">خرید و فروش</span>
      </Link>

      <Link
        href="/user/wallet"
        className={itemClass(isWallet)}
        aria-current={isWallet ? "page" : undefined}
      >
        <span className="sz-bnav-ic">
          <Icon name="wallet" />
        </span>
        <span className="sz-bnav-lbl">کیف پول</span>
      </Link>

      <Link
        href={accountHref}
        className={itemClass(isAccount)}
        aria-current={isAccount ? "page" : undefined}
      >
        <span className="sz-bnav-ic">
          <Icon name="user" />
        </span>
        <span className="sz-bnav-lbl">حساب کاربری</span>
      </Link>
    </nav>
  );
}
