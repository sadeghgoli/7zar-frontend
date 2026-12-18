"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "@/components/sunzar/Logo";
import { Icon } from "@/components/sunzar/Icons";
import ThemeToggle from "@/components/sunzar/ThemeToggle";
import { useGoldPrice } from "@/hooks/useGoldPrice";
import { useAuth } from "@/hooks/useAuth";
import { faNum } from "@/lib/format";

const HOME_LINKS = [
  { href: "#hero", label: "خانه", hash: true },
  { href: "#price", label: "قیمت", hash: true },
  { href: "#why", label: "مزایا", hash: true },
  { href: "#licenses", label: "مجوزها", hash: true },
  { href: "#services", label: "خدمات", hash: true },
  { href: "#faq", label: "سوالات", hash: true },
];

const PAGE_LINKS = [
  { href: "/", label: "خانه" },
  { href: "/gold-price", label: "قیمت طلا" },
  { href: "/guide", label: "راهنمای خرید" },
  { href: "/about", label: "درباره ما" },
  { href: "/faq", label: "سوالات متداول" },
  { href: "/contact", label: "تماس با ما" },
];

const TopNavbar = () => {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const loggedIn = useAuth();
  const { price, loading: priceLoading } = useGoldPrice();
  const hasPrice = Number.isFinite(price) && price > 0;
  const priceText = hasPrice ? faNum(price) : "—";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const links = isHome ? HOME_LINKS : PAGE_LINKS;
  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderLink = (link, mobile = false) => {
    const cls = mobile ? undefined : isActive(link.href) ? "is-active" : undefined;
    if (link.hash) {
      return (
        <a key={link.href} href={link.href} className={cls} onClick={() => setMenuOpen(false)}>
          {link.label}
        </a>
      );
    }
    return (
      <Link
        key={link.href}
        href={link.href}
        className={cls}
        onClick={() => (mobile ? setMenuOpen(false) : undefined)}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <nav className={`sz-nav ${scrolled ? "is-scrolled" : ""}`} aria-label="ناوبری اصلی">
      <div className="sz-wrap">
        <div className="sz-nav-in">
          <Brand onClick={() => setMenuOpen(false)} />

          <div className="sz-links" aria-label={isHome ? "بخش‌های صفحه" : "صفحات سایت"}>
            {links.map((l) => renderLink(l, false))}
          </div>

          <div className="sz-nav-end">
            <Link
              href={isHome ? "#price" : "/gold-price"}
              className="sz-price"
              title="قیمت لحظه‌ای هر گرم طلای آب‌شده"
              aria-busy={!hasPrice && priceLoading}
            >
              <span className="sz-tag">هر گرم</span>
              <b>
                {hasPrice || !priceLoading ? (
                  priceText
                ) : (
                  <span
                    className="inline-block h-3 w-16 rounded bg-current opacity-25 animate-pulse align-middle"
                    role="status"
                    aria-label="در حال دریافت قیمت"
                  />
                )}
              </b>
              <span>تومان</span>
            </Link>

            <ThemeToggle />

            <Link
              href={loggedIn ? "/user" : "/login"}
              className="sz-btn sz-btn-blue"
              aria-label={loggedIn ? "پنل کاربری" : "ورود به سون زر"}
            >
              <span className="sz-btn-long">{loggedIn ? "پنل کاربری" : "ورود به سون زر"}</span>
              <span className="sz-btn-short">{loggedIn ? "پنل" : "ورود"}</span>
            </Link>

            <button
              type="button"
              className="sz-icon-btn sz-menu-btn"
              aria-label={menuOpen ? "بستن منو" : "باز کردن منو"}
              aria-expanded={menuOpen}
              aria-controls="sz-mobile-menu"
              onClick={() => setMenuOpen((v) => !v)}
            >
              <Icon name={menuOpen ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </div>

      {menuOpen && (
        <div className="sz-mobile-menu" id="sz-mobile-menu">
          <div className="sz-mobile-price">
            <span>هر گرم طلای آب‌شده</span>
            <b>
              {hasPrice || !priceLoading ? (
                `${priceText} تومان`
              ) : (
                <span
                  className="inline-block h-3 w-20 rounded bg-current opacity-25 animate-pulse align-middle"
                  role="status"
                  aria-label="در حال دریافت قیمت"
                />
              )}
            </b>
          </div>
          {links.map((l) => renderLink(l, true))}
          <Link
            href={loggedIn ? "/user" : "/login"}
            className="sz-mobile-cta"
            onClick={() => setMenuOpen(false)}
          >
            {loggedIn ? "ورود به پنل کاربری" : "ورود / ثبت‌نام"}
          </Link>
        </div>
      )}
    </nav>
  );
};

export default TopNavbar;
