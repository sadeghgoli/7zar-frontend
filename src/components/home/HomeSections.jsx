"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { Icon } from "@/components/sunzar/Icons";
import { LogoMark, LOGO_PATH } from "@/components/sunzar/Logo";
import Phone from "@/components/home/Phone";
import { useAuth, tradeHref, panelHref } from "@/hooks/useAuth";

/* ------------------------------------------------------------------ why */

const WHY_LEFT = [
  { icon: "bolt", title: "قیمت لحظه‌ای و شفاف", text: "قیمت خرید و فروش بر اساس نرخ لحظه‌ای بازار، بدون کارمزد پنهان." },
  { icon: "swap", title: "نقدشوندگی سریع", text: "هر زمان خواستید طلای خود را بفروشید و موجودی را برداشت کنید." },
  { icon: "shield", title: "امن و دارای مجوز", text: "دارایی شما با پشتوانه‌های قانونی و زیرساخت امن نگهداری می‌شود." },
];
const WHY_RIGHT = [
  { icon: "box", title: "تحویل فیزیکی", text: "امکان دریافت طلای آب‌شده به‌صورت فیزیکی در صورت درخواست." },
  { icon: "start", title: "شروع با مبلغ کم", text: "حتی با مبالغ کوچک می‌توانید سرمایه‌گذاری روی طلا را شروع کنید." },
  { icon: "headset", title: "پشتیبانی ۲۴ ساعته", text: "تیم پشتیبانی در تمام روزهای هفته کنار شماست." },
];

function Feature({ icon, title, text }) {
  return (
    <div className="sz-card feat">
      <span className="fi">
        <Icon name={icon} />
      </span>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </div>
  );
}

export function WhySection() {
  return (
    <section className="sec" id="why">
      <div className="box">
        <div className="head center">
          <span className="sz-pill">
            <i />
            چرا سون زر؟
          </span>
          <h2 className="t">سرمایه‌گذاری روی طلا، ساده‌تر از همیشه</h2>
        </div>
        <div className="why">
          <div className="why-col">
            {WHY_LEFT.map((f) => (
              <Feature key={f.title} {...f} />
            ))}
          </div>
          <div className="phone-wrap">
            <Phone screen="home" />
          </div>
          <div className="why-col">
            {WHY_RIGHT.map((f) => (
              <Feature key={f.title} {...f} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- licenses */

function DotzCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv || typeof window === "undefined" || !window.Path2D) return;
    const root = document.documentElement;

    const draw = () => {
      const S = 520;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = S * dpr;
      cv.height = S * dpr;
      const c = cv.getContext("2d");
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, S, S);

      const m = document.createElement("canvas");
      m.width = m.height = S;
      const mc = m.getContext("2d");
      const sc = (S * 0.8) / 1398;
      mc.translate((S - 1236 * sc) / 2, (S - 1398 * sc) / 2);
      mc.scale(sc, sc);
      mc.fill(new Path2D(LOGO_PATH), "evenodd");

      const px = mc.getImageData(0, 0, S, S).data;
      const col = getComputedStyle(root).getPropertyValue("--logo").trim() || "#eab500";
      const st = 8;
      c.fillStyle = col;
      for (let y = st / 2; y < S; y += st) {
        for (let x = st / 2; x < S; x += st) {
          if (px[((y | 0) * S + (x | 0)) * 4 + 3] > 128) {
            c.globalAlpha = 0.3 + 0.7 * Math.min(1, Math.max(0, 1 - (y / S - 0.1) * 1.1));
            c.beginPath();
            c.arc(x, y, 2.1, 0, 6.2832);
            c.fill();
          }
        }
      }
      c.globalAlpha = 1;
    };

    draw();
    const mo = new MutationObserver(draw);
    mo.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    try {
      mq?.addEventListener?.("change", draw);
    } catch {}
    window.addEventListener("sz-theme", draw);
    window.addEventListener("resize", draw);
    return () => {
      mo.disconnect();
      try {
        mq?.removeEventListener?.("change", draw);
      } catch {}
      window.removeEventListener("sz-theme", draw);
      window.removeEventListener("resize", draw);
    };
  }, []);

  return <canvas id="dotz" ref={ref} aria-hidden="true" />;
}

export function LicensesSection() {
  return (
    <section className="sec" id="licenses">
      <div className="box lic">
        <div className="lic-txt">
          <span className="sz-pill">
            <i />
            مجوزهای رسمی سون زر
          </span>
          <h2 className="t">سرمایه‌گذاری امن با پشتوانه‌های قانونی</h2>
          <p className="lead">
            تمام فعالیت‌ها و معاملات آنلاین ما زیر نظر قوانین و مقررات کشور انجام می‌شود و امکان استعلام
            مجوزها از سایت سون زر و درگاه ملی مجوزها فراهم است.
          </p>
          <Link className="lnk" href="/about">
            مشاهده همه مجوزهای سون زر
            <Icon name="arrow-l" />
          </Link>
          <div className="badges" aria-label="جای نشان مجوزها">
            {["نشان ۱", "نشان ۲", "نشان ۳", "نشان ۴"].map((label) => (
              <div className="badge" key={label}>
                <i>
                  <Icon name="shield" />
                </i>
                {label}
              </div>
            ))}
          </div>
        </div>
        <div className="dotz-wrap">
          <DotzCanvas />
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- services */

const SERVICES = [
  {
    h: "خرید و فروش طلا در هر زمان و مکان",
    p: "می‌توانید از هر مکان و در هر زمانی، به‌سادگی طلای خود را بخرید و بفروشید و یک سرمایه‌گذاری سریع و امن را تجربه کنید.",
    l: [
      "سرمایه‌گذاری ۲۴ ساعته، بدون نیاز به پرداخت کامل نقدی",
      "خرید و فروش طلا بدون اجرت و مالیات",
      "فرآیند سریع و ساده در انجام معاملات",
      "امنیت بالا در نگهداری و حفظ طلا",
    ],
    s: "chart",
  },
  {
    h: "خرید قسطی و اعتبار طلا",
    p: "بدون پرداخت کامل مبلغ، طلا را به‌صورت قسطی بخرید و دارایی‌تان را قدم‌به‌قدم بسازید.",
    l: [
      "شروع خرید با پرداخت بخشی از مبلغ",
      "مشاهده‌ی اقساط و سررسیدها در یک نگاه",
      "افزایش موجودی طلا با هر قسط",
      "پشتیبانی در تمام مراحل",
    ],
    s: "credit",
  },
  {
    h: "سرمایه‌گذاری هدفمند روی طلا",
    p: "ارزش دارایی خود را لحظه‌ای ببینید و با خرید منظم، موجودی طلایتان را بالا ببرید.",
    l: [
      "نمودار ارزش دارایی به‌روز",
      "شروع با مبالغ کوچک",
      "فروش در هر زمان با قیمت لحظه‌ای",
      "گزارش ساده از تراکنش‌ها",
    ],
    s: "invest",
  },
];

const SERVICE_TABS = [
  { icon: "swap", label: "خرید و فروش" },
  { icon: "card", label: "اعتبار" },
  { icon: "trend", label: "سرمایه‌گذاری" },
];

export function ServicesSection() {
  const [idx, setIdx] = useState(0);
  const loggedIn = useAuth();
  const d = SERVICES[idx];

  return (
    <section className="sec" id="services">
      <div className="box">
        <div className="head center">
          <span className="sz-pill">
            <i />
            خدمات پلتفرم
          </span>
          <h2 className="t">هر چه برای سرمایه‌گذاری روی طلا نیاز دارید</h2>
        </div>

        <div className="tabs" role="tablist" aria-label="خدمات">
          {SERVICE_TABS.map((tab, i) => (
            <button
              key={tab.label}
              className="tab"
              role="tab"
              id={`svc-t${i}`}
              aria-selected={idx === i}
              type="button"
              onClick={() => setIdx(i)}
            >
              <Icon name={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="svc" id="svc" role="tabpanel" aria-labelledby={`svc-t${idx}`}>
          <div className="svc-txt">
            <h3>{d.h}</h3>
            <p className="lead">{d.p}</p>
            <ul className="ticks">
              {d.l.map((t) => (
                <li key={t}>
                  <i>
                    <Icon name="check" />
                  </i>
                  {t}
                </li>
              ))}
            </ul>
            <Link className="sz-btn sz-btn-dark sz-btn-lg" href={tradeHref(loggedIn)}>
              شروع خرید از سون زر
            </Link>
          </div>
          <div className="svc-phone">
            <Phone screen={d.s} />
          </div>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- reviews */

const REVIEWS = [
  ["کاوه مرادی", "ک م", "قیمت لحظه‌ای و شفاف، بدون کارمزد پنهان؛ تجربه‌ی خرید عالی بود.", "۴ روز پیش"],
  ["مریم حسینی", "م ح", "خیالم بابت امنیت و مجوزها راحت است؛ با اطمینان طلا نگه می‌دارم.", "۱ ماه پیش"],
  ["حسین کریمی", "ح ک", "پشتیبانی سریع پاسخ می‌دهد و برنامه واقعاً روان و ساده است.", "۵ روز پیش"],
  ["نگین رحیمی", "ن ر", "با مبلغ کم شروع کردم و فروش هم هر وقت خواستم انجام شد.", "۲ هفته پیش"],
  ["امیر صادقی", "ا ص", "نمودار قیمت و اعلان‌ها کمک کرد زمان خرید را بهتر انتخاب کنم.", "۳ هفته پیش"],
  ["سارا نجفی", "س ن", "ثبت درخواست تحویل ساده بود و پشتیبانی همه‌ی مراحل را توضیح داد.", "۲ ماه پیش"],
];

export function ReviewsSection() {
  const trackRef = useRef(null);
  const cardsRef = useRef([]);
  const [active, setActive] = useState(0);

  const computeActive = () => {
    const track = trackRef.current;
    if (!track) return 0;
    const tr = track.getBoundingClientRect();
    let best = 0;
    let bestDist = Infinity;
    cardsRef.current.forEach((c, i) => {
      if (!c) return;
      const d = Math.abs(c.getBoundingClientRect().right - tr.right);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    return best;
  };

  const go = (i) => {
    const track = trackRef.current;
    const cards = cardsRef.current;
    if (!track) return;
    const next = Math.max(0, Math.min(cards.length - 1, i));
    const card = cards[next];
    if (!card) return;
    const tr = track.getBoundingClientRect();
    const cr = card.getBoundingClientRect();
    track.scrollBy({ left: cr.right - tr.right, behavior: "smooth" });
  };

  return (
    <section className="sec" id="reviews">
      <div className="box">
        <div className="rev-head">
          <div className="head">
            <span className="sz-pill">
              <i />
              دیدگاه کاربران
            </span>
            <h2 className="t">کاربران سون زر چه می‌گویند؟</h2>
            <p className="lead">نظر کاربرانی که با سون زر طلا خریده، فروخته یا نگهداری کرده‌اند.</p>
          </div>
          <span className="sample">متن‌های این بخش نمونه است و باید با نظرات واقعی جایگزین شود</span>
        </div>

        <div
          className="track"
          id="track"
          ref={trackRef}
          tabIndex={0}
          aria-label="نظرات کاربران"
          onScroll={() => setActive(computeActive())}
        >
          {REVIEWS.map((r, i) => (
            <article
              className="sz-card rev"
              key={r[0]}
              ref={(el) => {
                cardsRef.current[i] = el;
              }}
            >
              <div className="rev-top">
                <span className="av">{r[1]}</span>
                <div>
                  <b>{r[0]}</b>
                  <small>کاربر</small>
                </div>
                <span className="stars" aria-label="۵ از ۵ ستاره">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Icon key={s} name="star" />
                  ))}
                </span>
              </div>
              <p>{r[2]}</p>
              <footer>
                <Icon name="clock" />
                {r[3]}
              </footer>
            </article>
          ))}
        </div>

        <div className="car-ctl">
          <button className="nav-arrow" type="button" aria-label="بعدی" onClick={() => go(active + 1)}>
            <Icon name="arrow-l" />
          </button>
          <div className="dots">
            {REVIEWS.map((r, i) => (
              <button
                key={r[0]}
                type="button"
                className={active === i ? "on" : ""}
                aria-label={`نظر ${i + 1}`}
                onClick={() => go(i)}
              />
            ))}
          </div>
          <button className="nav-arrow" type="button" aria-label="قبلی" onClick={() => go(active - 1)}>
            <Icon name="arrow-r" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- delivery */

export function DeliverySection() {
  const loggedIn = useAuth();
  const deliveryHref = loggedIn ? "/user/physical-delivery" : "/login?next=/user/physical-delivery";
  const address = "یزد – بلوار جمهوری کوچه رهبر پلاک ۵۱";
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <section className="sec" id="delivery">
      <div className="box loc">
        <div className="loc-txt">
          <span className="sz-pill">
            <i />
            تحویل فیزیکی
          </span>
          <h2 className="t">دریافت طلا به‌صورت فیزیکی</h2>
          <p className="lead">
            پس از خرید طلای آب‌شده در سون زر، هر زمان که بخواهید می‌توانید معادل موجودی خود را به‌صورت
            فیزیکی تحویل بگیرید. کافی است از طریق پنل کاربری درخواست تحویل ثبت کنید و در زمان تعیین‌شده به
            محل مراجعه کنید. تیم پشتیبانی ما در تمام مراحل همراه شماست تا فرآیندی امن، شفاف و بدون دغدغه را
            تجربه کنید.
          </p>
          <Link className="sz-btn sz-btn-dark sz-btn-lg" href={deliveryHref}>
            اطلاعات بیشتر
          </Link>
        </div>

        <div className="map" role="img" aria-label="نقشه‌ی دفتر مرکزی">
          <svg viewBox="0 0 520 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="520" height="440" fill="var(--map)" />
            <g fill="var(--map-blk)">
              <rect x="20" y="20" width="110" height="70" rx="6" />
              <rect x="150" y="30" width="90" height="60" rx="6" />
              <rect x="30" y="120" width="80" height="90" rx="6" />
              <rect x="130" y="130" width="70" height="70" rx="6" />
              <rect x="330" y="30" width="90" height="80" rx="6" />
              <rect x="430" y="60" width="70" height="90" rx="6" />
              <rect x="40" y="250" width="100" height="70" rx="6" />
              <rect x="170" y="240" width="80" height="80" rx="6" />
              <rect x="380" y="230" width="110" height="70" rx="6" />
            </g>
            <rect x="262" y="150" width="96" height="86" rx="10" fill="var(--map-park)" />
            <g stroke="var(--map-road)" strokeLinecap="round" fill="none">
              <path d="M-20 100H540M-20 220H540M-20 330H540M120 -20V460M240 -20V460M390 -20V460" strokeWidth="7" />
              <path d="M-20 160H540M-20 280H540M60 -20V460M320 -20V460M450 -20V460" strokeWidth="4" />
              <path d="M150 -20L420 300L560 470" strokeWidth="16" />
            </g>
            <g fill="var(--muted)" fontSize="11" opacity=".7">
              <text x="300" y="90" transform="rotate(50 300 90)">
                بلوار جمهوری اسلامی
              </text>
              <text x="130" y="206" transform="rotate(-90 130 206)">
                کوچه رهبر
              </text>
            </g>
            <g transform="translate(246 168)">
              <path d="M0 0c-14-18-20-26-20-38a20 20 0 0140 0c0 12-6 20-20 38z" fill="#2a6df4" />
              <circle cx="0" cy="-38" r="7" fill="#fff" />
            </g>
          </svg>
          <div className="sz-card map-card">
            <b>
              <Icon name="pin" />
              دفتر مرکزی
            </b>
            <span>{address}</span>
            <a href={mapsHref} target="_blank" rel="noopener noreferrer">
              <Icon name="nav" style={{ width: 16, height: 16 }} />
              مسیریابی
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- faq */

const FAQS = [
  [
    "طلای آب‌شده چیست؟",
    "طلای آب‌شده، طلای ذوب‌شده‌ای است که به‌صورت شمش و با نرخ هر گرم خرید و فروش می‌شود. در سون زر می‌توانید با قیمت لحظه‌ای بازار آن را بخرید، نگه دارید یا بفروشید.",
  ],
  [
    "با چه مبلغی می‌توانم شروع کنم؟",
    "با مبالغ کوچک هم می‌توانید شروع کنید. حداقل مبلغ سفارش هنگام ثبت سفارش در پنل کاربری به شما نمایش داده می‌شود.",
  ],
  [
    "چطور طلای خود را می‌فروشم؟",
    "از بخش فروش، مقدار طلا را وارد کنید. مبلغ بر اساس قیمت لحظه‌ای محاسبه می‌شود و پس از تایید سفارش به حساب شما واریز می‌شود.",
  ],
  [
    "سون زر چه مجوزهایی دارد؟",
    "مجوزهای رسمی سون زر در بخش مجوزها نمایش داده می‌شود و امکان استعلام آن‌ها از مراجع مربوطه فراهم است.",
  ],
  [
    "قیمت خرید و فروش چگونه تعیین می‌شود؟",
    "قیمت بر اساس نرخ لحظه‌ای بازار تعیین می‌شود و به‌صورت زنده در صفحه‌ی اصلی و پنل کاربری نمایش داده می‌شود.",
  ],
  [
    "امکان تحویل فیزیکی وجود دارد؟",
    "بله. پس از خرید می‌توانید درخواست تحویل ثبت کنید و در زمان تعیین‌شده برای دریافت طلا مراجعه کنید.",
  ],
];

export function FaqSection() {
  return (
    <section className="sec" id="faq">
      <div className="box faq">
        <div className="faq-list">
          {FAQS.map(([q, a]) => (
            <details className="q" key={q}>
              <summary>
                {q}
                <Icon name="down" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <div className="faq-side">
          <span className="mark">
            <LogoMark />
          </span>
          <h2 className="t" style={{ fontSize: "clamp(1.4rem,2.6vw,1.8rem)" }}>
            سوالات پرتکرار کاربران
          </h2>
          <p className="lead">
            در این بخش می‌توانید رایج‌ترین پرسش‌های کاربران را مشاهده کنید و در کوتاه‌ترین زمان پاسخ خود را
            پیدا کنید. اگر سوال دیگری داشتید، تیم پشتیبانی همیشه در دسترس است.
          </p>
          <Link className="btn-out" href="/faq">
            سایر سوالات شما
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- app */

export function AppSection() {
  const loggedIn = useAuth();
  const notReady = () => toast("این بخش به‌زودی در دسترس قرار می‌گیرد.");

  return (
    <section className="sec" id="app">
      <div className="box app">
        <div className="app-txt">
          <span className="sz-pill">
            <i />
            همیشه در دسترس
          </span>
          <h2 className="t">اپلیکیشن سون زر را دریافت کنید</h2>
          <p className="lead">
            اپ اندروید سون زر را مستقیم دانلود کنید، یا وب‌اپ را روی گوشی خود اضافه کنید. همیشه و همه‌جا در
            دسترس.
          </p>
          <div className="app-btns">
            <button className="sz-btn sz-btn-dark" type="button" onClick={notReady}>
              <Icon name="device" />
              دانلود اپ اندروید
            </button>
            <button className="sz-btn sz-btn-line" type="button" onClick={notReady}>
              <Icon name="download" />
              نصب وب‌اپ (PWA)
            </button>
          </div>
          <Link className="lnk" style={{ color: "var(--muted)" }} href={panelHref(loggedIn)}>
            <Icon name="grid" />
            ورود به پنل
          </Link>
        </div>
        <div className="phones">
          <Phone screen="tx" />
          <Phone screen="wallet" />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- cta */

export function CtaSection() {
  const loggedIn = useAuth();

  return (
    <section className="sec" style={{ paddingBottom: 0 }}>
      <div className="box cta">
        <h2 className="t">همین حالا سرمایه‌گذاری روی طلا را شروع کنید</h2>
        <p className="lead">
          در چند دقیقه حساب بسازید، احراز هویت کنید و اولین خرید طلای آب‌شده‌تان را انجام دهید.
        </p>
        <div className="actions">
          <Link className="sz-btn sz-btn-dark sz-btn-lg" href={tradeHref(loggedIn)}>
            شروع خرید
            <Icon name="arrow-l" />
          </Link>
          <Link className="sz-btn sz-btn-line sz-btn-lg" href={panelHref(loggedIn)}>
            {loggedIn ? "ورود به پنل کاربری" : "ورود به سون زر"}
          </Link>
        </div>
      </div>
    </section>
  );
}
