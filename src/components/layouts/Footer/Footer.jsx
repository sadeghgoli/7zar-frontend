"use client";
import Link from "next/link";
import { FaInstagram, FaTelegram, FaWhatsapp, FaTwitter, FaLinkedinIn } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import Container from "@/components/elements/container/Container";

const Footer = () => {
    const currentYear = new Date().getFullYear();
    
    // Footer links
    const links = {
        aboutUs: [
            { title: "درباره ما", href: "/about" },
            { title: "تماس با ما", href: "/contact" },
            { title: "همکاری با ما", href: "/careers" },
            { title: "سوالات متداول", href: "/faq" },
        ],
        services: [
            { title: "خرید و فروش طلا", href: "/user/trade" },
            { title: "تحویل فیزیکی", href: "/user/physical-delivery" },
            { title: "کیف پول", href: "/user/wallet" },
            { title: "کسب درآمد", href: "/user/affiliate" },
        ],
        legal: [
            { title: "قوانین و مقررات", href: "/terms" },
            { title: "حریم خصوصی", href: "/privacy" },
            { title: "شکایات", href: "/complaints" },
            { title: "گزارش تخلف", href: "/report" },
        ],
        blog: [
            { title: "وبلاگ", href: "/blog" },
            { title: "آموزش خرید طلا", href: "/blog/category/gold-buying-guide" },
            { title: "اخبار بازار طلا", href: "/blog/category/gold-market-news" },
            { title: "مقالات سرمایه‌گذاری", href: "/blog/category/investment" },
        ],
    };
    
    // Social media links
    const socialLinks = [
        { icon: <FaInstagram />, href: "https://instagram.com/7zar", label: "اینستاگرام" },
        { icon: <FaTelegram />, href: "https://t.me/7zar", label: "تلگرام" },
        { icon: <FaWhatsapp />, href: "https://wa.me/989120515343", label: "واتساپ" },
        { icon: <FaTwitter />, href: "https://twitter.com/7zar", label: "توییتر" },
        { icon: <FaLinkedinIn />, href: "https://linkedin.com/company/7zar", label: "لینکدین" },
    ];
    
    // Contact info
    const contactInfo = {
        phone: "021-12345678",
        email: "info@7zar.ir",
        address: "تهران، خیابان ولیعصر، بالاتر از میدان ونک، برج سون زر، طبقه 10",
    };
    
    return (
        <footer className="bg-slate-900 text-white pt-16 pb-6 relative z-[10]">
            <Container>
                {/* Main footer content */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
                    {/* Logo and description */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="bg-white/10 p-2 rounded-lg">
                                <BsCoin className="text-[#b47d27] text-2xl" />
                            </div>
                            <h2 className="text-xl font-bold">سون زر</h2>
                        </div>
                        <p className="text-slate-300 mb-6">
                            سون زر، پلتفرم امن و شفاف برای سرمایه‌گذاری در بازار طلا. با ما می‌توانید با هر مبلغی، در بازار طلا سرمایه‌گذاری کنید و از مزایای آن بهره‌مند شوید.
                        </p>
                        
                        {/* Social media links */}
                        <div className="flex gap-3">
                            {socialLinks.map((social, index) => (
                                <a
                                    key={index}
                                    href={social.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="bg-white/10 p-2 rounded-lg hover:bg-[#b47d27]/20 transition-all"
                                    aria-label={social.label}
                                >
                                    {social.icon}
                                </a>
                            ))}
                        </div>
                    </div>
                    
                    {/* Quick links */}
                    <div>
                        <h3 className="text-lg font-bold mb-4 text-[#b47d27]">درباره ما</h3>
                        <ul className="space-y-2">
                            {links.aboutUs.map((link, index) => (
                                <li key={index}>
                                    <Link href={link.href} className="text-slate-300 hover:text-white transition-colors">
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    
                    <div>
                        <h3 className="text-lg font-bold mb-4 text-[#b47d27]">خدمات ما</h3>
                        <ul className="space-y-2">
                            {links.services.map((link, index) => (
                                <li key={index}>
                                    <Link href={link.href} className="text-slate-300 hover:text-white transition-colors">
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                    
                    <div>
                        <h3 className="text-lg font-bold mb-4 text-[#b47d27]">مطالب مفید</h3>
                        <ul className="space-y-2">
                            {links.blog.map((link, index) => (
                                <li key={index}>
                                    <Link href={link.href} className="text-slate-300 hover:text-white transition-colors">
                                        {link.title}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                
                {/* Contact info */}
                <div className="border-t border-slate-800 pt-8 pb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="flex items-start">
                            <div className="bg-white/10 p-2 rounded-lg ml-3 mt-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-bold mb-1">تلفن تماس</h4>
                                <p className="text-slate-300">{contactInfo.phone}</p>
                            </div>
                        </div>
                        
                        <div className="flex items-start">
                            <div className="bg-white/10 p-2 rounded-lg ml-3 mt-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-bold mb-1">ایمیل</h4>
                                <p className="text-slate-300">{contactInfo.email}</p>
                            </div>
                        </div>
                        
                        <div className="flex items-start">
                            <div className="bg-white/10 p-2 rounded-lg ml-3 mt-1">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="font-bold mb-1">آدرس</h4>
                                <p className="text-slate-300">{contactInfo.address}</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Bottom footer */}
                <div className="border-t border-slate-800 pt-6 flex flex-col md:flex-row justify-between items-center">
                    <p className="text-slate-400 text-sm mb-4 md:mb-0">
                        © {currentYear} سون زر. تمامی حقوق محفوظ است.
                    </p>
                    <div className="flex gap-4">
                        {links.legal.map((link, index) => (
                            <Link key={index} href={link.href} className="text-slate-400 text-sm hover:text-white transition-colors">
                                {link.title}
                            </Link>
                        ))}
                    </div>
                </div>
                
                {/* Trust badges */}
                <div className="mt-8 flex flex-wrap justify-center gap-6">
                    <div className="bg-white/5 p-3 rounded-lg">
                        <img src="/img/placeholder.svg" alt="نماد اعتماد الکترونیکی" width={80} height={80} />
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg">
                        <img src="/img/placeholder.svg" alt="نشان ملی ثبت" width={80} height={80} />
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg">
                        <img src="/img/placeholder.svg" alt="مجوز کسب و کار الکترونیکی" width={80} height={80} />
                    </div>
                    <div className="bg-white/5 p-3 rounded-lg">
                        <img src="/img/placeholder.svg" alt="عضو اتحادیه طلا و جواهر" width={80} height={80} />
                    </div>
                </div>

                <p className="text-center mt-4 text-xs">
                    طراحی و توسعه توسط شرکت داده پردازان سیمرغ دانش (الکتِرا)
                </p>
            </Container>
        </footer>
    );
};

export default Footer;
