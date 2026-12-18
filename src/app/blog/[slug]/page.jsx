"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FaCalendarAlt, FaUser, FaTag, FaClock, FaFacebook, FaTwitter, FaLinkedinIn, FaTelegram, FaWhatsapp, FaArrowLeft, FaArrowRight } from "react-icons/fa";
import Layout from "@/layouts/Nav";

export default function BlogPostPage({ params }) {
    const { slug } = params;
    const [post, setPost] = useState(null);
    const [relatedPosts, setRelatedPosts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        // In a real application, you would fetch the post data from an API
        // For this demo, we'll use mock data
        
        // Simulate API call delay
        setTimeout(() => {
            // Mock post data
            const mockPost = {
                id: 1,
                title: "راهنمای جامع خرید طلای آنلاین برای مبتدیان",
                slug: "beginners-guide-to-online-gold",
                content: `
                    <p>امروزه با گسترش فناوری و دیجیتالی شدن بسیاری از خدمات، خرید و فروش طلا نیز به صورت آنلاین امکان‌پذیر شده است. این روش جدید، مزایای زیادی نسبت به روش سنتی دارد، اما برای افرادی که تازه می‌خواهند وارد این حوزه شوند، ممکن است سوالات و ابهاماتی وجود داشته باشد.</p>
                    
                    <h2>مزایای خرید طلای آنلاین</h2>
                    <p>قبل از اینکه به جزئیات نحوه خرید طلای آنلاین بپردازیم، بهتر است با مزایای این روش آشنا شویم:</p>
                    <ul>
                        <li><strong>دسترسی 24 ساعته:</strong> برخلاف طلافروشی‌های سنتی که ساعات کاری محدودی دارند، پلتفرم‌های آنلاین خرید طلا به صورت 24 ساعته و در تمام روزهای هفته در دسترس هستند.</li>
                        <li><strong>قیمت شفاف:</strong> در خرید آنلاین طلا، قیمت‌ها به صورت لحظه‌ای و بر اساس قیمت جهانی و بازار داخلی به روز می‌شوند و کارمزدها نیز به صورت شفاف مشخص است.</li>
                        <li><strong>امکان خرید با هر مبلغی:</strong> در روش سنتی، شما مجبور هستید طلا را به صورت کامل (مثلاً یک سکه یا یک مثقال) خریداری کنید، اما در روش آنلاین می‌توانید با هر مبلغی که دارید، به همان میزان طلا خریداری کنید.</li>
                        <li><strong>امنیت بالا:</strong> پلتفرم‌های معتبر خرید طلای آنلاین، از سیستم‌های امنیتی پیشرفته برای حفاظت از اطلاعات و دارایی‌های کاربران استفاده می‌کنند.</li>
                        <li><strong>امکان تحویل فیزیکی:</strong> در اکثر پلتفرم‌های خرید طلای آنلاین، امکان تبدیل طلای مجازی به طلای فیزیکی و دریافت آن وجود دارد.</li>
                    </ul>
                    
                    <h2>نحوه خرید طلای آنلاین</h2>
                    <p>برای خرید طلای آنلاین، مراحل زیر را دنبال کنید:</p>
                    <ol>
                        <li><strong>انتخاب یک پلتفرم معتبر:</strong> اولین و مهم‌ترین قدم، انتخاب یک پلتفرم معتبر برای خرید طلای آنلاین است. سون زر یکی از معتبرترین پلتفرم‌های خرید و فروش طلای آنلاین در ایران است که با مجوزهای قانونی و پشتوانه طلای فیزیکی، امنیت سرمایه شما را تضمین می‌کند.</li>
                        <li><strong>ثبت‌نام و احراز هویت:</strong> پس از انتخاب پلتفرم مورد نظر، باید در آن ثبت‌نام کنید و مراحل احراز هویت را انجام دهید. این مرحله برای اطمینان از هویت کاربران و جلوگیری از تقلب و پولشویی انجام می‌شود.</li>
                        <li><strong>شارژ حساب کاربری:</strong> پس از تکمیل ثبت‌نام و احراز هویت، باید حساب کاربری خود را شارژ کنید. این کار معمولاً از طریق درگاه‌های پرداخت آنلاین یا انتقال بانکی انجام می‌شود.</li>
                        <li><strong>خرید طلا:</strong> پس از شارژ حساب، می‌توانید با مراجعه به بخش خرید طلا، مبلغ مورد نظر خود را وارد کرده و طلا خریداری کنید. قیمت طلا به صورت لحظه‌ای به روز می‌شود و شما می‌توانید با هر مبلغی که دارید، طلا خریداری کنید.</li>
                        <li><strong>مدیریت سبد دارایی:</strong> پس از خرید طلا، می‌توانید از طریق پنل کاربری خود، سبد دارایی خود را مدیریت کنید، میزان سود یا زیان خود را مشاهده کنید و در صورت تمایل، طلای خود را به فروش برسانید یا درخواست تحویل فیزیکی دهید.</li>
                    </ol>
                    
                    <h2>نکات مهم در خرید طلای آنلاین</h2>
                    <p>برای اینکه تجربه خرید طلای آنلاین موفقی داشته باشید، توجه به نکات زیر ضروری است:</p>
                    <ul>
                        <li><strong>اعتبار پلتفرم:</strong> قبل از هر چیز، از اعتبار پلتفرمی که برای خرید طلا انتخاب می‌کنید، اطمینان حاصل کنید. بررسی مجوزها، سابقه فعالیت، نظرات کاربران و پشتوانه طلای فیزیکی از جمله مواردی است که باید به آن‌ها توجه کنید.</li>
                        <li><strong>کارمزدها:</strong> هر پلتفرم خرید طلای آنلاین، کارمزدهایی برای خرید، فروش و نگهداری طلا دریافت می‌کند. قبل از خرید، از میزان این کارمزدها مطلع شوید.</li>
                        <li><strong>امنیت:</strong> اطمینان حاصل کنید که پلتفرم مورد نظر از سیستم‌های امنیتی پیشرفته برای حفاظت از اطلاعات و دارایی‌های کاربران استفاده می‌کند.</li>
                        <li><strong>پشتیبانی:</strong> یک پلتفرم خوب باید پشتیبانی قوی و پاسخگویی داشته باشد تا در صورت بروز مشکل یا داشتن سوال، بتوانید به راحتی با آن‌ها ارتباط برقرار کنید.</li>
                        <li><strong>تحویل فیزیکی:</strong> اگر قصد دارید در آینده طلای خود را به صورت فیزیکی دریافت کنید، از شرایط و هزینه‌های تحویل فیزیکی مطلع شوید.</li>
                    </ul>
                    
                    <h2>جمع‌بندی</h2>
                    <p>خرید طلای آنلاین، روشی مدرن و راحت برای سرمایه‌گذاری در بازار طلا است که مزایای زیادی نسبت به روش سنتی دارد. با انتخاب یک پلتفرم معتبر مانند سون زر و رعایت نکات ذکر شده، می‌توانید تجربه خرید طلای آنلاین موفقی داشته باشید و از مزایای این روش بهره‌مند شوید.</p>
                `,
                image: "/img/blog/featured-1.jpg",
                category: "آموزش خرید طلا",
                categorySlug: "gold-buying-guide",
                author: "علی محمدی",
                authorAvatar: "/img/avatars/placeholder.webp",
                date: "15 شهریور 1402",
                readTime: "8 دقیقه",
                tags: ["خرید طلا", "طلای آنلاین", "سرمایه‌گذاری", "راهنمای خرید"],
            };
            
            // Mock related posts
            const mockRelatedPosts = [
                {
                    id: 4,
                    title: "چگونه از طلای فیزیکی خود نگهداری کنیم؟",
                    slug: "how-to-store-physical-gold",
                    excerpt: "نکات مهم و کاربردی برای نگهداری صحیح از طلای فیزیکی و جلوگیری از آسیب‌های احتمالی...",
                    image: "/img/blog/post-2.jpg",
                    category: "طلای فیزیکی",
                    categorySlug: "physical-gold",
                    date: "28 مرداد 1402",
                },
                {
                    id: 6,
                    title: "آشنایی با انواع عیار طلا و تفاوت‌های آن‌ها",
                    slug: "gold-karat-types-and-differences",
                    excerpt: "طلا در عیارهای مختلفی عرضه می‌شود. در این مقاله با انواع عیار طلا و تفاوت‌های آن‌ها آشنا می‌شویم...",
                    image: "/img/blog/post-4.jpg",
                    category: "آموزش خرید طلا",
                    categorySlug: "gold-buying-guide",
                    date: "15 مرداد 1402",
                },
                {
                    id: 8,
                    title: "معرفی بهترین روش‌های سرمایه‌گذاری در طلا",
                    slug: "best-gold-investment-methods",
                    excerpt: "آشنایی با انواع روش‌های سرمایه‌گذاری در طلا و مزایا و معایب هر کدام...",
                    image: "/img/blog/post-6.jpg",
                    category: "سرمایه‌گذاری",
                    categorySlug: "investment",
                    date: "5 مرداد 1402",
                },
            ];
            
            setPost(mockPost);
            setRelatedPosts(mockRelatedPosts);
            setIsLoading(false);
        }, 500);
    }, [slug]);
    
    if (isLoading) {
        return (
            <Layout>
                <div className="py-12 px-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="animate-pulse">
                            <div className="h-8 bg-slate-200 rounded w-3/4 mb-4"></div>
                            <div className="h-4 bg-slate-200 rounded w-1/2 mb-8"></div>
                            <div className="h-64 bg-slate-200 rounded mb-8"></div>
                            <div className="space-y-3">
                                <div className="h-4 bg-slate-200 rounded"></div>
                                <div className="h-4 bg-slate-200 rounded"></div>
                                <div className="h-4 bg-slate-200 rounded"></div>
                                <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </Layout>
        );
    }
    
    if (!post) {
        return (
            <Layout>
                <div className="py-12 px-4">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-2xl font-bold mb-4">مقاله مورد نظر یافت نشد</h1>
                        <p className="text-slate-500 mb-6">متأسفانه مقاله‌ای با این مشخصات در سیستم ثبت نشده است.</p>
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
        <Layout title={`${post.title} | وبلاگ سون زر`} description={post.excerpt}>
            <div className="py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    {/* Breadcrumb */}
                    <div className="flex items-center text-sm text-slate-500 mb-6">
                        <Link href="/" className="hover:text-[#b47d27]">خانه</Link>
                        <span className="mx-2">/</span>
                        <Link href="/blog" className="hover:text-[#b47d27]">وبلاگ</Link>
                        <span className="mx-2">/</span>
                        <Link href={`/blog/category/${post.categorySlug}`} className="hover:text-[#b47d27]">{post.category}</Link>
                        <span className="mx-2">/</span>
                        <span className="text-slate-700">{post.title}</span>
                    </div>
                    
                    {/* Post header */}
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold mb-4">{post.title}</h1>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
                            <div className="flex items-center">
                                <FaCalendarAlt className="ml-1" />
                                <span>{post.date}</span>
                            </div>
                            <div className="flex items-center">
                                <FaClock className="ml-1" />
                                <span>{post.readTime} مطالعه</span>
                            </div>
                            <div className="flex items-center">
                                <FaTag className="ml-1" />
                                <Link href={`/blog/category/${post.categorySlug}`} className="text-[#b47d27] hover:underline">
                                    {post.category}
                                </Link>
                            </div>
                        </div>
                    </div>
                    
                    {/* Featured image */}
                    <div className="mb-8 rounded-xl overflow-hidden">
                        <img 
                            src={post.image} 
                            alt={post.title} 
                            className="w-full h-auto"
                        />
                    </div>
                    
                    {/* Author info */}
                    <div className="flex items-center mb-8 p-4 bg-slate-50 rounded-xl">
                        <img 
                            src={post.authorAvatar} 
                            alt={post.author} 
                            className="w-12 h-12 rounded-full ml-4"
                        />
                        <div>
                            <div className="font-bold">{post.author}</div>
                            <div className="text-sm text-slate-500">نویسنده و کارشناس بازار طلا</div>
                        </div>
                    </div>
                    
                    {/* Post content */}
                    <div className="mb-8 prose prose-slate max-w-none prose-headings:text-[#b47d27] prose-a:text-[#b47d27] prose-a:no-underline hover:prose-a:underline prose-img:rounded-xl">
                        <div dangerouslySetInnerHTML={{ __html: post.content }} />
                    </div>
                    
                    {/* Tags */}
                    <div className="mb-8">
                        <div className="text-lg font-bold mb-3">برچسب‌ها:</div>
                        <div className="flex flex-wrap gap-2">
                            {post.tags.map((tag, index) => (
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
                    
                    {/* Share buttons */}
                    <div className="mb-12">
                        <div className="text-lg font-bold mb-3">اشتراک‌گذاری:</div>
                        <div className="flex gap-2">
                            <button className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg transition-colors">
                                <FaFacebook />
                            </button>
                            <button className="bg-sky-500 hover:bg-sky-600 text-white p-2 rounded-lg transition-colors">
                                <FaTwitter />
                            </button>
                            <button className="bg-blue-700 hover:bg-blue-800 text-white p-2 rounded-lg transition-colors">
                                <FaLinkedinIn />
                            </button>
                            <button className="bg-blue-400 hover:bg-blue-500 text-white p-2 rounded-lg transition-colors">
                                <FaTelegram />
                            </button>
                            <button className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg transition-colors">
                                <FaWhatsapp />
                            </button>
                        </div>
                    </div>
                    
                    {/* Related posts */}
                    <div className="border-t border-slate-200 pt-12">
                        <h2 className="text-2xl font-bold mb-6">مقالات مرتبط</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {relatedPosts.map((relatedPost) => (
                                <div key={relatedPost.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                                    <div className="h-48 bg-slate-100">
                                        <img 
                                            src={relatedPost.image} 
                                            alt={relatedPost.title} 
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="p-4">
                                        <Link 
                                            href={`/blog/category/${relatedPost.categorySlug}`}
                                            className="text-[#b47d27] text-sm"
                                        >
                                            {relatedPost.category}
                                        </Link>
                                        <h3 className="font-bold mb-2 line-clamp-2">
                                            <Link href={`/blog/${relatedPost.slug}`} className="hover:text-[#b47d27] transition-colors">
                                                {relatedPost.title}
                                            </Link>
                                        </h3>
                                        <div className="flex items-center text-sm text-slate-500">
                                            <FaCalendarAlt className="ml-1" />
                                            <span>{relatedPost.date}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {/* Navigation */}
                    <div className="flex justify-between mt-12">
                        <Link href="/blog" className="flex items-center text-[#b47d27] hover:underline">
                            <FaArrowRight className="ml-2" />
                            بازگشت به وبلاگ
                        </Link>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
