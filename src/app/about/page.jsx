"use client";
import { FaCheckCircle, FaUsers, FaShieldAlt, FaChartLine, FaMedal } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import Layout from "@/layouts/Nav";
import Link from "next/link";
import { Button } from "@/components/elements/button/Button";

export default function AboutPage() {
    // Company stats
    const stats = [
        { id: 1, value: '۱۲,۰۰۰+', label: 'کاربر فعال', icon: <FaUsers className="text-blue-500" /> },
        { id: 2, value: '۱۵۰+', label: 'کیلوگرم طلای معامله شده', icon: <BsCoin className="text-[#b47d27]" /> },
        { id: 3, value: '۸۵,۰۰۰+', label: 'معامله موفق', icon: <FaChartLine className="text-green-500" /> },
        { id: 4, value: '۹۹.۹۹٪', label: 'رضایت مشتریان', icon: <FaMedal className="text-purple-500" /> },
    ];

    // Team members
    const team = [
        { id: 1, name: 'علی محمدی', position: 'مدیر عامل', image: '/img/avatars/placeholder.webp' },
        { id: 2, name: 'رضا کریمی', position: 'مدیر فنی', image: '/img/avatars/placeholder.webp' },
        { id: 3, name: 'مریم حسینی', position: 'مدیر مالی', image: '/img/avatars/placeholder.webp' },
        { id: 4, name: 'سارا رضایی', position: 'مدیر بازاریابی', image: '/img/avatars/placeholder.webp' },
    ];

    return (
        <Layout>
            <div className="py-12">
                {/* Hero section */}
                <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white py-20 px-4">
                    <div className="max-w-6xl mx-auto">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                            <div>
                                <h1 className="text-4xl font-bold mb-6">درباره سون زر</h1>
                                <p className="text-lg mb-8 text-white/90">
                                    سون زر با هدف ایجاد بستری امن و شفاف برای سرمایه‌گذاری در بازار طلا تأسیس شده است. ما به مشتریان خود این امکان را می‌دهیم تا با هر مبلغی، در بازار طلا سرمایه‌گذاری کنند و از مزایای آن بهره‌مند شوند.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <Link href="/contact">
                                        <Button classes="py-3 px-6 font-bold bg-white text-[#b47d27] hover:bg-white/90 transition-all">
                                            تماس با ما
                                        </Button>
                                    </Link>
                                    <Link href="/user/trade">
                                        <Button classes="py-3 px-6 font-bold border border-white text-white hover:bg-white/10 transition-all">
                                            شروع سرمایه‌گذاری
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                            <div className="hidden lg:block">
                                <div className="relative">
                                    <div className="absolute -top-6 -left-6 w-20 h-20 border-4 border-white/30 rounded-full"></div>
                                    <div className="absolute -bottom-6 -right-6 w-16 h-16 border-2 border-white/30 rounded-full"></div>
                                    <img 
                                        src="/img/dummy/logo.png" 
                                        alt="سون زر" 
                                        className="w-full max-w-md mx-auto"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Our story */}
                <div className="max-w-6xl mx-auto py-16 px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">داستان ما</h2>
                        <p className="text-slate-500 max-w-3xl mx-auto">
                            چگونه سون زر به یکی از بزرگترین پلتفرم‌های خرید و فروش طلای مجازی در ایران تبدیل شد
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                        <div>
                            <div className="bg-[#b47d27]/5 p-6 rounded-xl">
                                <h3 className="text-xl font-bold mb-4 text-[#b47d27]">شروع فعالیت</h3>
                                <p className="text-slate-600 mb-4">
                                    سون زر در سال 1398 با هدف ایجاد بستری امن و شفاف برای سرمایه‌گذاری در بازار طلا تأسیس شد. ایده اولیه از آنجا شکل گرفت که بنیان‌گذاران ما متوجه شدند بسیاری از افراد علاقه‌مند به سرمایه‌گذاری در بازار طلا هستند، اما به دلیل محدودیت‌های مالی یا نگرانی از نگهداری فیزیکی طلا، امکان این کار را ندارند.
                                </p>
                                <p className="text-slate-600">
                                    با تلاش تیم متخصص و متعهد ما، توانستیم اولین نسخه پلتفرم خود را در همان سال راه‌اندازی کنیم و به سرعت مورد استقبال کاربران قرار گرفتیم.
                                </p>
                            </div>
                            
                            <div className="bg-[#b47d27]/5 p-6 rounded-xl mt-6">
                                <h3 className="text-xl font-bold mb-4 text-[#b47d27]">رشد و توسعه</h3>
                                <p className="text-slate-600 mb-4">
                                    با گذشت زمان و افزایش اعتماد کاربران، توانستیم خدمات خود را گسترش دهیم و امکانات جدیدی مانند تحویل فیزیکی طلا، کارت‌های هدیه طلا و برنامه همکاری در فروش را به پلتفرم خود اضافه کنیم.
                                </p>
                                <p className="text-slate-600">
                                    امروز، سون زر با بیش از 12,000 کاربر فعال و بیش از 150 کیلوگرم طلای معامله شده، به یکی از بزرگترین پلتفرم‌های خرید و فروش طلای مجازی در ایران تبدیل شده است.
                                </p>
                            </div>
                        </div>
                        
                        <div className="space-y-6">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-[#b47d27]/20 to-transparent rounded-xl"></div>
                                <img 
                                    src="/img/goldbar.png" 
                                    alt="طلای شمش" 
                                    className="w-full rounded-xl"
                                />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-slate-50 p-6 rounded-xl">
                                    <div className="text-3xl font-bold text-[#b47d27] mb-2">1398</div>
                                    <p className="text-slate-600">سال تأسیس</p>
                                </div>
                                <div className="bg-slate-50 p-6 rounded-xl">
                                    <div className="text-3xl font-bold text-[#b47d27] mb-2">24/7</div>
                                    <p className="text-slate-600">خدمات شبانه‌روزی</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="bg-slate-50 py-16">
                    <div className="max-w-6xl mx-auto px-4">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold mb-4">سون زر در یک نگاه</h2>
                            <p className="text-slate-500 max-w-3xl mx-auto">
                                آمار و ارقامی که نشان‌دهنده عملکرد و موفقیت ما در ارائه خدمات به مشتریان است
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {stats.map((stat) => (
                                <div key={stat.id} className="bg-white p-8 rounded-xl shadow-sm text-center">
                                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                        {stat.icon}
                                    </div>
                                    <div className="text-3xl font-bold text-[#b47d27] mb-2">{stat.value}</div>
                                    <p className="text-slate-600">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Our values */}
                <div className="max-w-6xl mx-auto py-16 px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold mb-4">ارزش‌های ما</h2>
                        <p className="text-slate-500 max-w-3xl mx-auto">
                            اصول و ارزش‌هایی که در تمام فعالیت‌های ما نمایان است و به آن‌ها پایبند هستیم
                        </p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                            <div className="w-12 h-12 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] mb-4">
                                <FaShieldAlt />
                            </div>
                            <h3 className="text-xl font-bold mb-3">امنیت و اعتماد</h3>
                            <p className="text-slate-600">
                                امنیت سرمایه مشتریان و ایجاد اعتماد متقابل، مهم‌ترین اصل در فعالیت‌های ماست. تمامی طلاهای خریداری شده توسط مشتریان، به صورت فیزیکی در خزانه‌های استاندارد و تحت نظارت نهادهای قانونی نگهداری می‌شوند.
                            </p>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                            <div className="w-12 h-12 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] mb-4">
                                <FaCheckCircle />
                            </div>
                            <h3 className="text-xl font-bold mb-3">شفافیت</h3>
                            <p className="text-slate-600">
                                ما به شفافیت در تمامی معاملات و فعالیت‌های خود اعتقاد داریم. قیمت‌های لحظه‌ای، کارمزدها و شرایط معاملات به صورت شفاف و واضح به اطلاع مشتریان می‌رسد و هیچ هزینه پنهانی وجود ندارد.
                            </p>
                        </div>
                        
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                            <div className="w-12 h-12 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] mb-4">
                                <FaUsers />
                            </div>
                            <h3 className="text-xl font-bold mb-3">مشتری‌مداری</h3>
                            <p className="text-slate-600">
                                رضایت مشتریان، هدف اصلی ماست. ما همواره تلاش می‌کنیم تا با ارائه خدمات با کیفیت، پشتیبانی 24 ساعته و توسعه مداوم پلتفرم خود، تجربه‌ای لذت‌بخش و مطمئن برای مشتریان فراهم کنیم.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Our team */}
                <div className="bg-slate-50 py-16">
                    <div className="max-w-6xl mx-auto px-4">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold mb-4">تیم ما</h2>
                            <p className="text-slate-500 max-w-3xl mx-auto">
                                آشنایی با افراد متخصص و متعهدی که سون زر را به موفقیت رسانده‌اند
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {team.map((member) => (
                                <div key={member.id} className="bg-white rounded-xl shadow-sm overflow-hidden">
                                    <div className="h-64 bg-slate-100">
                                        <img 
                                            src={member.image} 
                                            alt={member.name} 
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                    <div className="p-4 text-center">
                                        <h3 className="font-bold text-lg">{member.name}</h3>
                                        <p className="text-slate-500">{member.position}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] py-16">
                    <div className="max-w-4xl mx-auto px-4 text-center text-white">
                        <h2 className="text-3xl font-bold mb-6">با ما همراه شوید</h2>
                        <p className="text-lg mb-8 text-white/90">
                            با سون زر، سرمایه‌گذاری در بازار طلا را به راحتی و با اطمینان تجربه کنید
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/user/trade">
                                <Button classes="py-3 px-8 font-bold bg-white text-[#b47d27] hover:bg-white/90 transition-all">
                                    شروع سرمایه‌گذاری
                                </Button>
                            </Link>
                            <Link href="/contact">
                                <Button classes="py-3 px-8 font-bold border border-white text-white hover:bg-white/10 transition-all">
                                    تماس با ما
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
