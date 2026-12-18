"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FaSearch, FaCalendarAlt, FaArrowLeft, FaArrowRight } from "react-icons/fa";
import Layout from "@/layouts/Nav";

export default function BlogCategoryPage({ params }) {
    const { slug } = params;
    const [category, setCategory] = useState(null);
    const [posts, setPosts] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        // In a real application, you would fetch the category and posts data from an API
        // For this demo, we'll use mock data
        
        // Simulate API call delay
        setTimeout(() => {
            // Mock categories data
            const categories = {
                "gold-market-news": {
                    id: 1,
                    name: "اخبار بازار طلا",
                    slug: "gold-market-news",
                    description: "آخرین اخبار و تحولات بازار طلا در ایران و جهان"
                },
                "gold-buying-guide": {
                    id: 2,
                    name: "آموزش خرید طلا",
                    slug: "gold-buying-guide",
                    description: "راهنمای جامع خرید طلا و نکات مهم برای سرمایه‌گذاری در این بازار"
                },
                "investment": {
                    id: 3,
                    name: "سرمایه‌گذاری",
                    slug: "investment",
                    description: "استراتژی‌ها و روش‌های مختلف سرمایه‌گذاری در بازار طلا"
                },
                "market-analysis": {
                    id: 4,
                    name: "تحلیل بازار",
                    slug: "market-analysis",
                    description: "تحلیل‌های تخصصی بازار طلا و پیش‌بینی روندهای آینده"
                },
                "physical-gold": {
                    id: 5,
                    name: "طلای فیزیکی",
                    slug: "physical-gold",
                    description: "اطلاعات مفید درباره خرید، نگهداری و فروش طلای فیزیکی"
                }
            };
            
            // Mock posts data
            const allPosts = [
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
                {
                    id: 9,
                    title: "بانک مرکزی چین خرید طلا را افزایش داد",
                    slug: "china-central-bank-increases-gold-purchases",
                    excerpt: "بانک مرکزی چین برای هفتمین ماه متوالی به خرید طلا ادامه داد و ذخایر طلای خود را افزایش داد...",
                    image: "/img/blog/post-7.jpg",
                    category: "اخبار بازار طلا",
                    categorySlug: "gold-market-news",
                    author: "رضا کریمی",
                    date: "1 مرداد 1402",
                    readTime: "4 دقیقه",
                },
                {
                    id: 10,
                    title: "تفاوت طلای آب‌شده و شمش طلا چیست؟",
                    slug: "difference-between-melted-gold-and-gold-bars",
                    excerpt: "بررسی تفاوت‌های طلای آب‌شده و شمش طلا از نظر قیمت، خلوص، نقدشوندگی و سرمایه‌گذاری...",
                    image: "/img/blog/post-8.jpg",
                    category: "طلای فیزیکی",
                    categorySlug: "physical-gold",
                    author: "سارا رضایی",
                    date: "25 تیر 1402",
                    readTime: "6 دقیقه",
                },
                {
                    id: 11,
                    title: "نحوه محاسبه سود و زیان در سرمایه‌گذاری طلا",
                    slug: "calculating-profit-loss-in-gold-investment",
                    excerpt: "آموزش نحوه محاسبه سود و زیان در سرمایه‌گذاری طلا با در نظر گرفتن کارمزدها و مالیات...",
                    image: "/img/blog/post-9.jpg",
                    category: "سرمایه‌گذاری",
                    categorySlug: "investment",
                    author: "امیر حسینی",
                    date: "20 تیر 1402",
                    readTime: "9 دقیقه",
                },
                {
                    id: 12,
                    title: "چگونه عیار طلا را در خانه تشخیص دهیم؟",
                    slug: "how-to-test-gold-purity-at-home",
                    excerpt: "روش‌های ساده و کاربردی برای تشخیص عیار طلا در خانه بدون نیاز به تجهیزات پیچیده...",
                    image: "/img/blog/post-10.jpg",
                    category: "آموزش خرید طلا",
                    categorySlug: "gold-buying-guide",
                    author: "فاطمه محمدی",
                    date: "15 تیر 1402",
                    readTime: "8 دقیقه",
                },
            ];
            
            const selectedCategory = categories[slug];
            const categoryPosts = allPosts.filter(post => post.categorySlug === slug);
            
            setCategory(selectedCategory);
            setPosts(categoryPosts);
            setIsLoading(false);
        }, 500);
    }, [slug]);
    
    // Filter posts based on search term
    const filteredPosts = searchTerm 
        ? posts.filter(post => 
            post.title.includes(searchTerm) || 
            post.excerpt.includes(searchTerm)
          )
        : posts;
    
    if (isLoading) {
        return (
            <Layout>
                <div className="py-12 px-4">
                    <div className="max-w-6xl mx-auto">
                        <div className="animate-pulse">
                            <div className="h-8 bg-slate-200 rounded w-1/3 mb-4"></div>
                            <div className="h-4 bg-slate-200 rounded w-1/2 mb-8"></div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="h-64 bg-slate-200 rounded"></div>
                                <div className="h-64 bg-slate-200 rounded"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }
    
    if (!category) {
        return (
            <Layout>
                <div className="py-12 px-4">
                    <div className="max-w-6xl mx-auto text-center">
                        <h1 className="text-2xl font-bold mb-4">دسته‌بندی مورد نظر یافت نشد</h1>
                        <p className="text-slate-500 mb-6">متأسفانه دسته‌بندی مورد نظر شما در سیستم ثبت نشده است.</p>
                        <Link href="/blog" className="inline-flex items-center bg-[#b47d27] text-white py-2 px-4 rounded-lg hover:bg-[#a06c1e] transition-colors">
                            <FaArrowRight className="ml-2" />
                            بازگشت به وبلاگ
                        </Link>
                    </div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title={`${category.name} | وبلاگ سون زر`} description={category.description}>
            <div className="py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    {/* Breadcrumb */}
                    <div className="flex items-center text-sm text-slate-500 mb-6">
                        <Link href="/" className="hover:text-[#b47d27]">خانه</Link>
                        <span className="mx-2">/</span>
                        <Link href="/blog" className="hover:text-[#b47d27]">وبلاگ</Link>
                        <span className="mx-2">/</span>
                        <span className="text-slate-700">{category.name}</span>
                    </div>
                    
                    {/* Category header */}
                    <div className="mb-12 text-center">
                        <h1 className="text-3xl font-bold mb-4">{category.name}</h1>
                        <p className="text-slate-500 max-w-2xl mx-auto">
                            {category.description}
                        </p>
                        
                        {/* Search bar */}
                        <div className="mt-8 max-w-xl mx-auto">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder={`جستجو در ${category.name}...`}
                                    className="w-full pr-12 py-3 pl-4 border border-slate-300 rounded-lg"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>
                        </div>
                    </div>
                    
                    {/* Posts */}
                    {filteredPosts.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredPosts.map((post) => (
                                <div key={post.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                                    <div className="h-48 bg-slate-100">
                                        <img 
                                            src={post.image} 
                                            alt={post.title} 
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="p-6">
                                        <h3 className="text-xl font-bold mb-3">
                                            <Link href={`/blog/${post.slug}`} className="hover:text-[#b47d27] transition-colors">
                                                {post.title}
                                            </Link>
                                        </h3>
                                        <p className="text-slate-500 mb-4 line-clamp-2">{post.excerpt}</p>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center text-sm text-slate-500">
                                                <FaCalendarAlt className="ml-1" />
                                                <span>{post.date}</span>
                                            </div>
                                            <Link href={`/blog/${post.slug}`} className="text-[#b47d27] hover:underline flex items-center text-sm">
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
                                نمایش همه مقالات {category.name}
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
                                <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-300 text-slate-500 hover:bg-slate-50">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    )}
                    
                    {/* Back to blog */}
                    <div className="mt-12 text-center">
                        <Link href="/blog" className="inline-flex items-center text-[#b47d27] hover:underline">
                            <FaArrowRight className="ml-2" />
                            بازگشت به صفحه اصلی وبلاگ
                        </Link>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
