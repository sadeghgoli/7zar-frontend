"use client";
import Link from "next/link";
import { Brand } from "@/components/sunzar/Logo";
import { Icon } from "@/components/sunzar/Icons";
import { FaInstagram, FaTelegram, FaWhatsapp } from "react-icons/fa";

const COLUMNS = [
  {
    title: "خدمات",
    links: [
      { title: "خرید و فروش طلا", href: "/user/trade" },
      { title: "کیف پول", href: "/user/wallet" },
      { title: "تحویل فیزیکی", href: "/user/physical-delivery" },
      { title: "کسب درآمد", href: "/user/affiliate" },
    ],
  },
  {
    title: "دسترسی سریع",
    links: [
      { title: "خانه", href: "/" },
      { title: "قیمت طلا", href: "/gold-price" },
      { title: "راهنمای خرید", href: "/guide" },
      { title: "وبلاگ", href: "/blog" },
      { title: "درباره ما", href: "/about" },
      { title: "تماس با ما", href: "/contact" },
    ],
  },
  {
    title: "قوانین",
    links: [
      { title: "قوانین و مقررات", href: "/terms" },
      { title: "حریم خصوصی", href: "/privacy" },
      { title: "سوالات متداول", href: "/faq" },
    ],
  },
];

const SOCIALS = [
  { label: "اینستاگرام", href: "https://instagram.com/7zar", icon: <FaInstagram /> },
  { label: "تلگرام", href: "https://t.me/sevenzar", icon: <FaTelegram /> },
  { label: "واتساپ", href: "https://wa.me/989151706897", icon: <FaWhatsapp /> },
];

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="sz-footer">
      <div className="sz-wrap">
        <div className="sz-foot">
          <div className="sz-f-brand">
            <Brand />
            <p>سون زر، پلتفرم خرید و فروش طلای آب‌شده با قیمت لحظه‌ای و امکان تحویل فیزیکی.</p>
            <div className="sz-f-ct">
              <span>
                <Icon name="pin" />
                آدرس: چهار راه بیهق، طلافروشی صادقی منش
              </span>
              <span>
                <Icon name="mail" />
                ایمیل: info@7zar.com
              </span>
              <span>
                <Icon name="phone" />
                تلفن: ۰۹۱۵۱۷۰۶۸۹۷
              </span>
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4>{col.title}</h4>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href + l.title}>
                    <Link href={l.href}>{l.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4>مجوزهای سون زر</h4>
            <div className="sz-badges" aria-label="نشان‌های مجوز">
              <div className="sz-badge">
                <i>
                  <Icon name="shield" />
                </i>
                مجوز فعالیت
              </div>
              <div className="sz-badge">
                <a
                  className="sz-enamad"
                  referrerPolicy="origin"
                  target="_blank"
                  href="https://trustseal.enamad.ir/?id=7510258&Code=lgqhZeE2cWSMK0jCqrUpbApC7zSD4WUX"
                  aria-label="نماد اعتماد الکترونیکی (اینماد)"
                >
                  <img
                    referrerPolicy="origin"
                    src="https://trustseal.enamad.ir/logo.aspx?id=7510258&Code=lgqhZeE2cWSMK0jCqrUpbApC7zSD4WUX"
                    alt=""
                    style={{ cursor: "pointer" }}
                    code="lgqhZeE2cWSMK0jCqrUpbApC7zSD4WUX"
                  />
                </a>
                نماد اعتماد
              </div>
            </div>
          </div>
        </div>

        <div className="sz-foot-b">
          <span>تمامی حقوق برای سون زر محفوظ است. © {currentYear}</span>
          <div className="sz-soc">
            {SOCIALS.map((s) => (
              <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}>
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
