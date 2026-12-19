import Layout from "@/layouts/Nav";
import HomeHero3D from "@/components/home/HomeHero3D";
import PriceTrade from "@/components/home/PriceTrade";
import {
  WhySection,
  LicensesSection,
  ServicesSection,
  ReviewsSection,
  DeliverySection,
  FaqSection,
  AppSection,
  CtaSection,
  HeritageSection,
} from "@/components/home/HomeSections";

const webPageJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: "سون زر - خرید و فروش طلای مجازی امن و مطمئن",
  description:
    "سون زر - پلتفرم امن و مطمئن برای خرید و فروش طلای مجازی. سرمایه‌گذاری در طلا بدون نگرانی از نگهداری فیزیکی.",
  url: "https://7zar.com",
  mainEntity: {
    "@type": "FinancialService",
    name: "سون زر",
    description: "خدمات خرید و فروش طلای مجازی",
    serviceType: "Gold Trading",
    areaServed: "Iran",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "خدمات طلای مجازی",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: "خرید طلای مجازی" },
          price: "0",
          priceCurrency: "IRR",
        },
        {
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: "فروش طلای مجازی" },
          price: "0",
          priceCurrency: "IRR",
        },
      ],
    },
  },
  breadcrumb: {
    "@type": "BreadcrumbList",
    itemListElement: [{ "@type": "ListItem", position: 1, name: "خانه", item: "https://7zar.com" }],
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "طلای آب‌شده چیست؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "طلای آب‌شده، طلای ذوب‌شده‌ای است که به‌صورت شمش و با نرخ هر گرم خرید و فروش می‌شود. در سون زر می‌توانید با قیمت لحظه‌ای بازار آن را بخرید، نگه دارید یا بفروشید.",
      },
    },
    {
      "@type": "Question",
      name: "با چه مبلغی می‌توانم شروع کنم؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "با مبالغ کوچک هم می‌توانید شروع کنید. حداقل مبلغ سفارش هنگام ثبت سفارش در پنل کاربری به شما نمایش داده می‌شود.",
      },
    },
    {
      "@type": "Question",
      name: "چطور طلای خود را می‌فروشم؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "از بخش فروش، مقدار طلا را وارد کنید. مبلغ بر اساس قیمت لحظه‌ای محاسبه می‌شود و پس از تایید سفارش به حساب شما واریز می‌شود.",
      },
    },
    {
      "@type": "Question",
      name: "سون زر چه مجوزهایی دارد؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "مجوزهای رسمی سون زر در بخش مجوزها نمایش داده می‌شود و امکان استعلام آن‌ها از مراجع مربوطه فراهم است.",
      },
    },
    {
      "@type": "Question",
      name: "قیمت خرید و فروش چگونه تعیین می‌شود؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "قیمت بر اساس نرخ لحظه‌ای بازار تعیین می‌شود و به‌صورت زنده در صفحه‌ی اصلی و پنل کاربری نمایش داده می‌شود.",
      },
    },
    {
      "@type": "Question",
      name: "امکان تحویل فیزیکی وجود دارد؟",
      acceptedAnswer: {
        "@type": "Answer",
        text: "بله. پس از خرید می‌توانید درخواست تحویل ثبت کنید و در زمان تعیین‌شده برای دریافت طلا مراجعه کنید.",
      },
    },
  ],
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Layout>
        <div className="sz-home">
          <HomeHero3D />
          <PriceTrade />
          <WhySection />
          <LicensesSection />
          <ServicesSection />
          <ReviewsSection />
          <DeliverySection />
          <FaqSection />
          <AppSection />
          <CtaSection />
          <HeritageSection />
        </div>
      </Layout>
    </>
  );
}
