import "@/styles/stye.scss";
import "@/styles/sunzar.css";
import "@/styles/sunzar-home.css";
import { Toaster } from "react-hot-toast";
import MaintenanceGate from "@/components/system/MaintenanceGate";
import AnnouncementModal from "@/components/system/AnnouncementModal";
import { IconSprite } from "@/components/sunzar/Icons";

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://7zar.com"),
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
    url: "https://7zar.com",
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
  alternates: { canonical: "https://7zar.com" },
  icons: {
    icon: [
      { url: "/img/logo/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/img/logo/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/img/logo/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/img/logo/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "سون زر",
  alternateName: "Talay Amin",
  url: "https://7zar.com",
  logo: "https://7zar.com/img/logo.png",
  description: "سون زر - پلتفرم امن و مطمئن برای خرید و فروش طلای مجازی",
};

// Applies the stored theme before first paint (prevents a light/dark flash).
const themeInitScript = `try{var t=localStorage.getItem('sz-theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <meta name="enamad" content="37581502" />
      </head>
      <body>
        <IconSprite />
        <Toaster
          position="top-center"
          reverseOrder={false}
          toastOptions={{
            style: {
              fontFamily: "var(--font)",
              direction: "rtl",
              background: "var(--fg)",
              color: "var(--bg)",
              borderRadius: 14,
              fontSize: "0.9rem",
              boxShadow: "var(--shadow)",
            },
          }}
        />
        <MaintenanceGate>
          {children}
          <AnnouncementModal />
        </MaintenanceGate>
      </body>
    </html>
  );
}
