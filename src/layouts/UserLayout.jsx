import Head from "next/head";
import TopNavigationProvider from "@/components/layouts/top-navigation/TopNavigationProvider";
import {usePathname} from "next/navigation";
import UserAside from "@/components/asides/UserAside";
import Container from "@/components/elements/container/Container";

const siteTitle = process.env.NEXT_PUBLIC_SITE_NAME;
const siteDescription = process.env.NEXT_PUBLIC_SITE_DESCRIPTION;
const UserLayout = ({
                    children,
                    title = siteTitle,
                    description = siteDescription,
                }) => {
    const pathname = usePathname()

    return (
        <div>
            <Head>
                <title>{title}</title>
                <meta name="description" content={description}/>
                <meta name="viewport" content="width=device-width, initial-scale=1"/>
                <meta property="locale" content="fa IR"/>
                <meta name="robots" content="index,follow,max-image-preview:large"/>
                <meta name="twitter:card" content="summary large image"/>
                <meta property="og:height" content="630"/>
                <meta property="og:image:width" content="1200"/>
                <meta property="og:image:type" content="image/png"/>
                <meta property="og:type" content="website"/>
                <link rel="manifest" href="/manifest.json"/>
                <meta name="msapplication-TileColor" content="#ffffff"/>
                <meta name="theme-color" content="#ffffff"/>
            </Head>

            <div className="min-h-screen overflow-hidden transition-all duration-300">
                <TopNavigationProvider></TopNavigationProvider>
            </div>
            <div style={pathname != '/' ? {marginTop: '100px'} : {}}>
                <Container>
                    <div className="grid grid-cols-4 gap-4">
                        <UserAside></UserAside>
                        <div className="col-span-3">
                            {children}
                        </div>
                    </div>
                </Container>

            </div>
        </div>
    )
}

export default UserLayout