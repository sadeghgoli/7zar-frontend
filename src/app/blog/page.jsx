"use client";
import { useState } from "react";
import Link from "next/link";
import { FaSearch, FaCalendarAlt, FaUser, FaTag, FaArrowLeft } from "react-icons/fa";
import Layout from "@/layouts/Nav";

export default function BlogPage() {
    const [searchTerm, setSearchTerm] = useState('');
    
    // Mock categories
    const categories = [
        { id: 1, name: "اخبار بازار طلا", slug: "gold-market-news", count: 12 },
        { id: 2, name: "آموزش خرید طلا", slug: "gold-buying-guide", count: 8 },
        { id: 3, name: "سرمایه‌گذاری", slug: "investment", count: 15 },
        { id: 4, name: "تحلیل بازار", slug: "market-analysis", count: 10 },
        { id: 5, name: "طلای فیزیکی", slug: "physical-gold", count: 6 },
    ];
    
    // Mock popular tags
    const tags = [
        "قیمت طلا", "سکه", "بازار جهانی", "سرمایه‌گذاری", "طلای آب‌شده", 
        "نوسانات بازار", "طلای خام", "طلای مجازی", "طلای فیزیکی", "نگهداری طلا"
    ];
    
    // Mock featured posts
    const featuredPosts = [
        {
            id: 1,
            title: "راهنمای جامع خرید طلای آنلاین برای مبتدیان",
            slug: "beginners-guide-to-online-gold",
            excerpt: "در این مقاله، راهنمای کامل خرید طلای آنلاین برای افرادی که تازه می‌خواهند وارد این حوزه شوند را بررسی می‌کنیم...",
            image: "/img/blog/featured-1.jpg",
            category: "آموزش خرید طلا",
            categorySlug: "gold-buying-guide",
            author: "علی محمدی",
            date: "15 شهریور 1402",
            readTime: "8 دقیقه",
        },
        {
            id: 2,
            title: "تحلیل قیمت طلا در سال 1402؛ روند صعودی ادامه دارد؟",
            slug: "gold-price-analysis-2023",
            excerpt: "بررسی روند قیمت طلا در سال جاری و پیش‌بینی‌های کارشناسان برای ماه‌های آینده...",
            image: "/img/blog/featured-2.jpg",
            category: "تحلیل بازار",
            categorySlug: "market-analysis",
            author: "مریم حسینی",
            date: "8 شهریور 1402",
            readTime: "10 دقیقه",
        },
    ];
    
    // Mock latest posts
    const latestPosts = [
        {
            id: 3,
            title: "مقایسه سرمایه‌گذاری در طلا، ارز و بورس در شرایط فعلی اقتصاد",
            slug: "gold-vs-forex-vs-stock-market",
            excerpt: "کدام بازار برای سرمایه‌گذاری در شرایط فعلی اقتصادی مناسب‌تر است؟ مقایسه جامع بازارهای طلا، ارز و بورس...",
            image: "/img/blog/post-1.jpg",
            category: "سرمایه‌گذاری",
            categorySlug: "investment",
            author: "رضا کریمی",
            date: "2 شهریور 1402",
            readTime: "12 دقیقه",
        },
        {
            id: 4,
            title: "چگونه از طلای فیزیکی خود نگهداری کنیم؟",
            slug: "how-to-store-physical-gold",
            excerpt: "نکات مهم و کاربردی برای نگهداری صحیح از طلای فیزیکی و جلوگیری از آسیب‌های احتمالی...",
            image: "/img/blog/post-2.jpg",
            category: "طلای فیزیکی",
            categorySlug: "physical-gold",
            author: "سارا رضایی",
            date: "28 مرداد 1402",
            readTime: "6 دقیقه",
        },
        {
            id: 5,
            title: "تاثیر نوسانات ارز بر قیمت طلا در بازار داخلی",
            slug: "currency-fluctuations-impact-on-gold",
            excerpt: "بررسی رابطه میان نوسانات نرخ ارز و تغییرات قیمت طلا در بازار داخلی ایران...",
            image: "/img/blog/post-3.jpg",
            category: "تحلیل بازار",
            categorySlug: "market-analysis",
            author: "امیر حسینی",
            date: "20 مرداد 1402",
            readTime: "9 دقیقه",
        },
        {
            id: 6,
            title: "آشنایی با انواع عیار طلا و تفاوت‌های آن‌ها",
            slug: "gold-karat-types-and-differences",
            excerpt: "طلا در عیارهای مختلفی عرضه می‌شود. در این مقاله با انواع عیار طلا و تفاوت‌های آن‌ها آشنا می‌شویم...",
            image: "/img/blog/post-4.jpg",
            category: "آموزش خرید طلا",
            categorySlug: "gold-buying-guide",
            author: "فاطمه محمدی",
            date: "15 مرداد 1402",
            readTime: "7 دقیقه",
        },
        {
            id: 7,
            title: "افزایش تقاضای جهانی طلا در سه ماهه دوم سال 2023",
            slug: "global-gold-demand-increase-q2-2023",
            excerpt: "گزارش شورای جهانی طلا از افزایش چشمگیر تقاضای جهانی طلا در سه ماهه دوم سال 2023...",
            image: "/img/blog/post-5.jpg",
            category: "اخبار بازار طلا",
            categorySlug: "gold-market-news",
            author: "محمد احمدی",
            date: "10 مرداد 1402",
            readTime: "5 دقیقه",
        },
        {
            id: 8,
            title: "معرفی بهترین روش‌های سرمایه‌گذاری در طلا",
            slug: "best-gold-investment-methods",
            excerpt: "آشنایی با انواع روش‌های سرمایه‌گذاری در طلا و مزایا و معایب هر کدام...",
            image: "/img/blog/post-6.jpg",
            category: "سرمایه‌گذاری",
            categorySlug: "investment",
            author: "علی محمدی",
            date: "5 مرداد 1402",
            readTime: "11 دقیقه",
        },
    ];
    
    // Filter posts based on search term
    const filteredPosts = searchTerm 
        ? [...featuredPosts, ...latestPosts].filter(post => 
            post.title.includes(searchTerm) || 
            post.excerpt.includes(searchTerm) ||
            post.category.includes(searchTerm)
          )
        : latestPosts;

    return (
        <Layout title="وبلاگ سون زر | مقالات و اخبار بازار طلا" description="آخرین مقالات، اخبار و تحلیل‌های بازار طلا در وبلاگ سون زر">
            <div className="py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    {/* Hero section */}
                    <div className="mb-12 text-center">
                        <h1 className="text-3xl font-bold mb-4">وبلاگ سون زر</h1>
                        <p className="text-slate-500 max-w-2xl mx-auto">
                            آخرین اخبار، مقالات آموزشی و تحلیل‌های تخصصی بازار طلا
                        </p>
                        
                        {/* Search bar */}
                        <div className="mt-8 max-w-xl mx-auto">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder="جستجو در مقالات..."
                                    className="w-full pr-12 py-3 pl-4 border border-slate-300 rounded-lg"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>
                        </div>
                    </div>

                    {/* Featured posts */}
                    {!searchTerm && (
                        <div className="mb-16">
                            <h2 className="text-2xl font-bold mb-6">مقالات ویژه</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {featuredPosts.map((post) => (
                                    <div key={post.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                                        <div className="relative h-64 bg-slate-100">
                                            <img 
                                                src={post.image} 
                                                alt={post.title} 
                                                className="w-full h-full object-cover"
                                            />
                                            <Link 
                                                href={`/blog/category/${post.categorySlug}`}
                                                className="absolute top-4 right-4 bg-[#b47d27] text-white text-sm py-1 px-3 rounded-full"
                                            >
                                                {post.category}
                                            </Link>
                                        </div>
                                        <div className="p-6">
                                            <h3 className="text-xl font-bold mb-3">
                                                <Link href={`/blog/${post.slug}`} className="hover:text-[#b47d27] transition-colors">
                                                    {post.title}
                                                </Link>
                                            </h3>
                                            <p className="text-slate-500 mb-4">{post.excerpt}</p>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center text-sm text-slate-500">
                                                    <FaUser className="ml-1" />
                                                    <span>{post.author}</span>
                                                    <span className="mx-2">•</span>
                                                    <FaCalendarAlt className="ml-1" />
                                                    <span>{post.date}</span>
                                                </div>
                                                <span className="text-sm text-slate-500">{post.readTime} مطالعه</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Main content */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Posts */}
                        <div className="lg:col-span-2">
                            <h2 className="text-2xl font-bold mb-6">
                                {searchTerm ? 'نتایج جستجو' : 'آخرین مقالات'}
                            </h2>
                            
                            {filteredPosts.length > 0 ? (
                                <div className="space-y-8">
                                    {filteredPosts.map((post) => (
                                        <div key={post.id} className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col md:flex-row">
                                            <div className="md:w-1/3 h-48 md:h-auto bg-slate-100">
                                                <img 
                                                    src={post.image} 
                                                    alt={post.title} 
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="md:w-2/3 p-6">
                                                <Link 
                                                    href={`/blog/category/${post.categorySlug}`}
                                                    className="inline-block text-[#b47d27] text-sm mb-2"
                                                >
                                                    {post.category}
                                                </Link>
                                                <h3 className="text-xl font-bold mb-3">
                                                    <Link href={`/blog/${post.slug}`} className="hover:text-[#b47d27] transition-colors">
                                                        {post.title}
                                                    </Link>
                                                </h3>
                                                <p className="text-slate-500 mb-4">{post.excerpt}</p>
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center text-sm text-slate-500">
                                                        <FaCalendarAlt className="ml-1" />
                                                        <span>{post.date}</span>
                                                        <span className="mx-2">•</span>
                                                        <span>{post.readTime} مطالعه</span>
                                                    </div>
                                                    <Link href={`/blog/${post.slug}`} className="text-[#b47d27] hover:underline flex items-center">
                                                        <span>ادامه مطلب</span>
                                                        <FaArrowLeft className="mr-1" />
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white rounded-xl shadow-md p-8 text-center">
                                    <p className="text-slate-500">نتیجه‌ای برای جستجوی شما یافت نشد.</p>
                                    <button 
                                        className="text-[#b47d27] hover:underline mt-2"
                                        onClick={() => setSearchTerm('')}
                                    >
                                        نمایش همه مقالات
                                    </button>
                                </div>
                            )}
                            
                            {/* Pagination */}
                            {filteredPosts.length > 0 && !searchTerm && (
                                <div className="mt-12 flex justify-center">
                                    <div className="flex gap-2">
                                        <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-300 text-slate-500 hover:bg-slate-50">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                        <button className="w-10 h-10 flex items-center justify-center rounded-lg bg-[#b47d27] text-white">1</button>
                                        <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-300 text-slate-500 hover:bg-slate-50">2</button>
                                        <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-300 text-slate-500 hover:bg-slate-50">3</button>
                                        <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-300 text-slate-500 hover:bg-slate-50">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                        
                        {/* Sidebar */}
                        <div className="space-y-8">
                            {/* Categories */}
                            <div className="bg-white rounded-xl shadow-md p-6">
                                <h3 className="text-lg font-bold mb-4 pb-2 border-b border-slate-100">دسته‌بندی‌ها</h3>
                                <ul className="space-y-2">
                                    {categories.map((category) => (
                                        <li key={category.id}>
                                            <Link 
                                                href={`/blog/category/${category.slug}`} 
                                                className="flex items-center justify-between py-2 hover:text-[#b47d27] transition-colors"
                                            >
                                                <span>{category.name}</span>
                                                <span className="bg-slate-100 text-slate-500 text-xs py-1 px-2 rounded-full">
                                                    {category.count}
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            
                            {/* Popular tags */}
                            <div className="bg-white rounded-xl shadow-md p-6">
                                <h3 className="text-lg font-bold mb-4 pb-2 border-b border-slate-100">برچسب‌های محبوب</h3>
                                <div className="flex flex-wrap gap-2">
                                    {tags.map((tag, index) => (
                                        <Link 
                                            key={index} 
                                            href={`/blog/tag/${tag.replace(/ /g, '-')}`}
                                            className="bg-slate-100 hover:bg-[#b47d27]/10 text-slate-700 hover:text-[#b47d27] py-1 px-3 rounded-full text-sm transition-colors"
                                        >
                                            {tag}
                                        </Link>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Newsletter */}
                            <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] rounded-xl shadow-md p-6 text-white">
                                <h3 className="text-lg font-bold mb-2">خبرنامه</h3>
                                <p className="text-white/90 mb-4">
                                    برای دریافت آخرین اخبار و مقالات در حوزه طلا و سرمایه‌گذاری، در خبرنامه ما عضو شوید.
                                </p>
                                <div className="space-y-3">
                                    <input 
                                        type="email" 
                                        placeholder="ایمیل خود را وارد کنید" 
                                        className="w-full py-2 px-4 rounded-lg text-slate-800"
                                    />
                                    <button className="w-full py-2 px-4 bg-white text-[#b47d27] rounded-lg font-bold hover:bg-white/90 transition-colors">
                                        عضویت
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
