"use client";
import Head from "next/head";
import TopNavigationProvider from "@/components/layouts/top-navigation/TopNavigationProvider";
import Footer from "@/components/layouts/Footer/Footer";
import Container from "@/components/elements/container/Container";
import {usePathname} from "next/navigation";

const siteTitle = process.env.NEXT_PUBLIC_SITE_NAME;
const siteDescription = process.env.NEXT_PUBLIC_SITE_DESCRIPTION;
const Layout = ({
                    children,
                    title = siteTitle,
                    description = siteDescription,
                }) => {
    const pathname = usePathname()

    return (
        <div className="flex flex-col min-h-screen">
            <Head>
                <title>37581502</title>
                {/* <title>{title}</title> */}
                <meta name="description" content={description}/>
                <meta name="keywords" content="طلای مجازی, خرید طلا, فروش طلا, سرمایه‌گذاری طلا, قیمت طلا, سون زر, طلا آنلاین, طلای آب شده, سکه طلا"/>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <meta property="locale" content="fa IR"/>
                <meta name="robots" content="index,follow,max-image-preview:large"/>
                <meta name="googlebot" content="index,follow"/>
                <meta name="bingbot" content="index,follow"/>
                <meta name="twitter:card" content="summary large image"/>
                <meta name="twitter:title" content={title}/>
                <meta name="twitter:description" content={description}/>
                <meta name="twitter:image" content="/img/og-image.jpg"/>
                <meta property="og:title" content={title}/>
                <meta property="og:description" content={description}/>
                <meta property="og:url" content={`https://7zar.ir${pathname}`}/>
                <meta property="og:site_name" content="سون زر"/>
                <meta property="og:locale" content="fa_IR"/>
                <meta property="og:type" content="website"/>
                <meta property="og:image" content="/img/og-image.jpg"/>
                <meta property="og:image:width" content="1200"/>
                <meta property="og:image:height" content="630"/>
                <meta property="og:image:alt" content="سون زر - خرید و فروش طلای مجازی"/>
                <link rel="canonical" href={`https://7zar.ir${pathname}`}/>
                <link rel="manifest" href="/manifest.json"/>
                <meta name="msapplication-TileColor" content="#b47d27"/>
                <meta name="theme-color" content="#b47d27"/>
                <meta name="apple-mobile-web-app-capable" content="yes"/>
                <meta name="apple-mobile-web-app-status-bar-style" content="default"/>
                <meta name="apple-mobile-web-app-title" content="سون زر"/>
                <link rel="apple-touch-icon" href="/img/logo/apple-touch-icon.png"/>
                <link rel="icon" type="image/png" sizes="32x32" href="/img/logo/favicon-32x32.png"/>
                <link rel="icon" type="image/png" sizes="16x16" href="/img/logo/favicon-16x16.png"/>
                <link rel="preconnect" href="https://fonts.googleapis.com"/>
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
            </Head>

            <div>
                <TopNavigationProvider />
            </div>
            <main className="flex-grow" style={pathname != '/' ? {marginTop: '100px'} : {}}>
                {children}
            </main>
            <Footer />
        </div>
    )
}

export default Layout