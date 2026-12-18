import "@/styles/stye.scss";
import { Toaster } from "react-hot-toast";
import MaintenanceGate from "@/components/system/MaintenanceGate";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://7zar.ir"),
  title: " سون زر - خرید و فروش طلای مجازی امن و مطمئن",
  description:
    "سون زر  - پلتفرم امن و مطمئن برای خرید و فروش طلای مجازی. سرمایه‌گذاری در طلا بدون نگرانی از نگهداری فیزیکی. قیمت‌های لحظه‌ای، کارمزد شفاف، پشتیبانی 24 ساعته.",
  keywords: "طلای مجازی, خرید طلا, فروش طلا, سرمایه‌گذاری طلا, قیمت طلا, سون زر, طلا آنلاین",
  authors: [{ name: "سون زر" }],
  creator: "سون زر",
  publisher: "سون زر",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: "https://7zar.ir",
    siteName: "سون زر",
    title: "سون زر - خرید و فروش طلای مجازی امن و مطمئن",
    description:
      "سون زر - پلتفرم امن و مطمئن برای خرید و فروش طلای مجازی. سرمایه‌گذاری در طلا بدون نگرانی از نگهداری فیزیکی.",
    images: [{ url: "/img/og-image.jpg", width: 1200, height: 630, alt: "سون زر - خرید و فروش طلای مجازی" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "سون زر - خرید و فروش طلای مجازی امن و مطمئن",
    description: "سون زر - پلتفرم امن و مطمئن برای خرید و فروش طلای مجازی.",
    images: ["/img/og-image.jpg"],
  },
  alternates: { canonical: "https://7zar.ir" },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "سون زر",
  alternateName: "Talay Amin",
  url: "https://7zar.ir",
  logo: "https://7zar.ir/img/logo.png",
  description: "سون زر - پلتفرم امن و مطمئن برای خرید و فروش طلای مجازی",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <meta name="enamad" content="37581502" />
      </head>
      <body>
        <Toaster position="top-center" reverseOrder={false} />
        <MaintenanceGate>{children}</MaintenanceGate>
      </body>
    </html>
  );
}
