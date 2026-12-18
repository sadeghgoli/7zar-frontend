"use client";

import { Icon } from "@/components/sunzar/Icons";
import { useGoldPrice } from "@/hooks/useGoldPrice";
import { faNum } from "@/lib/format";

const SPARK_FILL =
  "M0 30 C12 28 18 18 30 22 S52 34 64 20 S88 8 100 14 S128 28 140 16 L160 10 L160 44 L0 44Z";
const SPARK_LINE = "M0 30 C12 28 18 18 30 22 S52 34 64 20 S88 8 100 14 S128 28 140 16 L160 10";

function Spark() {
  return (
    <svg className="spark" viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true">
      <path d={SPARK_FILL} fill="#f3dd9c" />
      <path d={SPARK_LINE} fill="none" stroke="#d99a14" strokeWidth="1.5" />
    </svg>
  );
}

function Tile({ icon, bg, fg, label }) {
  return (
    <div className="p-tile">
      <i style={{ background: bg, color: fg }}>
        <Icon name={icon} />
      </i>
      {label}
    </div>
  );
}

function PhoneNav() {
  return (
    <div className="p-nav">
      <span>
        <Icon name="user" />
        حساب
      </span>
      <span>
        <Icon name="wallet" />
        کیف پول
      </span>
      <span className="mid">
        <Icon name="swap" />
      </span>
      <span>
        <Icon name="coin" />
        طلا
      </span>
      <span>
        <Icon name="home" />
        خانه
      </span>
    </div>
  );
}

function renderScreen(screen, price, changePercent) {
  const p = Number.isFinite(price) && price > 0 ? price : null;
  const chg = Number.isFinite(changePercent) ? changePercent : null;

  if (screen === "chart") {
    return (
      <div className="scr">
        <div className="p-top">
          <Icon name="arrow-l" />
          <Icon name="clock" />
        </div>
        <div className="p-big">{p != null ? faNum(p) : "—"} تومان</div>
        <div className="mut" style={{ textAlign: "center" }}>
          هر گرم طلای آب‌شده
        </div>
        <div className="p-card" style={{ padding: "4px 0 0" }}>
          <Spark />
        </div>
        <div className="p-seg">
          <span>روزانه</span>
          <span>هفتگی</span>
          <span>ماهانه</span>
          <span className="on">سالانه</span>
        </div>
        <div className="p-btns">
          <span className="pb pb-b">خرید طلا</span>
          <span className="pb pb-l">فروش طلا</span>
        </div>
        <div className="p-list">
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="coin" />
              </i>
              آخرین قیمت
            </span>
            <b>{p != null ? faNum(p) : "—"}</b>
          </div>
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="trend" />
              </i>
              تغییر امروز
            </span>
            <b className="bad">
              {chg != null ? `${chg >= 0 ? "▲" : "▼"} ${faNum(Math.abs(chg).toFixed(2))}٪` : "—"}
            </b>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "credit") {
    return (
      <div className="scr">
        <div className="p-top">
          <Icon name="arrow-l" />
          <Icon name="bell" />
        </div>
        <div className="p-banner">
          <span>خرید قسطی طلا</span>
          <i />
        </div>
        <div className="p-card">
          <div className="p-row">
            <span className="mut">اعتبار قابل استفاده</span>
            <b>{faNum(120000000)} تومان</b>
          </div>
          <div className="p-btns">
            <span className="pb pb-b">شروع خرید قسطی</span>
            <span className="pb pb-l">جزئیات</span>
          </div>
        </div>
        <b>اقساط پیش‌رو</b>
        <div className="p-list">
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="clock" />
              </i>
              قسط ۲ از ۶
            </span>
            <b>{faNum(8200000)}</b>
          </div>
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="clock" />
              </i>
              قسط ۳ از ۶
            </span>
            <b>{faNum(8200000)}</b>
          </div>
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="check" />
              </i>
              قسط ۱ از ۶
            </span>
            <b className="ok">پرداخت شد</b>
          </div>
        </div>
        <PhoneNav />
      </div>
    );
  }

  if (screen === "invest") {
    return (
      <div className="scr">
        <div className="p-top">
          <Icon name="arrow-l" />
          <Icon name="bell" />
        </div>
        <span className="mut">ارزش دارایی شما</span>
        <div className="p-big" style={{ textAlign: "right" }}>
          {faNum(86400000)} تومان
        </div>
        <b className="ok">▲ ۳٫۴٪ این ماه</b>
        <div className="p-card" style={{ padding: "4px 0 0" }}>
          <Spark />
        </div>
        <div className="p-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
          <Tile icon="coin" bg="#fff1d6" fg="#c27a00" label="موجودی" />
          <Tile icon="trend" bg="#e4f6ea" fg="#1f9d55" label="سود و زیان" />
          <Tile icon="clock" bg="#e3eeff" fg="#1c5bd0" label="تاریخچه" />
        </div>
        <div className="p-btns">
          <span className="pb pb-b">خرید طلا</span>
          <span className="pb pb-l">فروش طلا</span>
        </div>
        <PhoneNav />
      </div>
    );
  }

  if (screen === "wallet") {
    return (
      <div className="scr">
        <div className="p-top">
          <Icon name="arrow-l" />
          <Icon name="wallet" />
        </div>
        <span className="mut" style={{ textAlign: "right" }}>
          موجودی کیف پول
        </span>
        <div className="p-big" style={{ textAlign: "right" }}>
          {faNum(12540000)} <small>تومان</small>
        </div>
        <div className="p-btns">
          <span className="pb pb-b">واریز</span>
          <span className="pb pb-l">برداشت</span>
        </div>
        <b>تراکنش‌ها</b>
        <div className="p-seg">
          <span>برداشت</span>
          <span>واریز</span>
          <span className="on">همه</span>
        </div>
        <div className="p-list">
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="down" />
              </i>
              واریز به کیف پول
            </span>
            <b className="ok">+{faNum(5000000)}</b>
          </div>
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="coin" />
              </i>
              خرید طلا
            </span>
            <b>{faNum(776)} سوت</b>
          </div>
        </div>
      </div>
    );
  }

  if (screen === "tx") {
    return (
      <div className="scr">
        <div className="p-top">
          <Icon name="arrow-l" />
          <Icon name="clock" />
        </div>
        <div className="p-seg">
          <span>همه</span>
          <span>خرید و فروش</span>
          <span>واریز</span>
          <span>برداشت</span>
        </div>
        <div className="p-list">
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="coin" />
              </i>
              خرید طلا
            </span>
            <b>۰٫۷۷۶ گرم</b>
          </div>
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="swap" />
              </i>
              فروش طلا
            </span>
            <b>۰٫۴۱۸ گرم</b>
          </div>
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="down" />
              </i>
              واریز به کیف پول
            </span>
            <b className="ok">+{faNum(4500000)}</b>
          </div>
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="coin" />
              </i>
              خرید طلا
            </span>
            <b>۰٫۲۰۵ گرم</b>
          </div>
          <div className="p-item">
            <span className="l">
              <i>
                <Icon name="swap" />
              </i>
              فروش طلا
            </span>
            <b>۱٫۱۰۰ گرم</b>
          </div>
        </div>
      </div>
    );
  }

  /* home */
  return (
    <div className="scr">
      <div className="p-top">
        <Icon name="bell" />
        <Icon name="user" />
      </div>
      <div className="p-banner">
        <span>تسویه حساب فوری</span>
        <i />
      </div>
      <div className="p-card">
        <div className="p-row">
          <span className="mut">طلای در دسترس</span>
          <b>●●●● گرم</b>
        </div>
        <div className="p-btns">
          <span className="pb pb-b">خرید طلا</span>
          <span className="pb pb-l">واریز تومان</span>
        </div>
      </div>
      <div className="p-card">
        <div className="p-row">
          <b>قیمت طلا</b>
          <b>{faNum(p)} تومان</b>
        </div>
        <Spark />
      </div>
      <div className="p-grid">
        <Tile icon="card" bg="#e3eeff" fg="#1c5bd0" label="خرید قسطی" />
        <Tile icon="swap" bg="#e4f6ea" fg="#1f9d55" label="انتقال طلا" />
        <Tile icon="box" bg="#fff1d6" fg="#c27a00" label="تحویل فیزیکی" />
        <Tile icon="start" bg="#fde4e8" fg="#d23f58" label="سفارش دلخواه" />
        <Tile icon="gift" bg="#ece6ff" fg="#6a45d6" label="کارت هدیه" />
        <Tile icon="trend" bg="#e3f4f8" fg="#0f7e96" label="پس‌انداز" />
        <Tile icon="headset" bg="#e3eeff" fg="#1c5bd0" label="پشتیبانی" />
        <Tile icon="clock" bg="#fff1d6" fg="#c27a00" label="تاریخچه" />
      </div>
      <PhoneNav />
    </div>
  );
}

export default function Phone({ screen = "home", price = null }) {
  const { price: livePrice, changePercent } = useGoldPrice({ pollMs: 60000 });
  const value = Number.isFinite(price) && price > 0 ? price : livePrice;
  return <div className="phone">{renderScreen(screen, value, changePercent)}</div>;
}
