"use client";
import { useState } from "react";
import { FaFileAlt, FaSearch } from "react-icons/fa";
import Layout from "@/layouts/Nav";
import Link from "next/link";

export default function TermsPage() {
    const [searchTerm, setSearchTerm] = useState('');

    // Sections of terms and conditions
    const sections = [
        {
            id: 'introduction',
            title: 'مقدمه و تعاریف',
            content: `
                <p>به وب‌سایت سون زر خوش آمدید. استفاده از خدمات و محتوای این وب‌سایت، به معنای پذیرش شرایط و ضوابط زیر است. لطفاً این شرایط را با دقت مطالعه کنید.</p>
                <p>در این قوانین و مقررات، عبارات زیر در معانی مشروح به کار می‌روند:</p>
                <ul>
                    <li><strong>سون زر:</strong> شرکت سون زر (سهامی خاص) به شماره ثبت 123456 است.</li>
                    <li><strong>کاربر:</strong> هر شخص حقیقی یا حقوقی که در وب‌سایت سون زر ثبت‌نام کرده و از خدمات آن استفاده می‌کند.</li>
                    <li><strong>وب‌سایت:</strong> وب‌سایت رسمی سون زر به آدرس www.7zar.com است.</li>
                    <li><strong>خدمات:</strong> کلیه خدمات ارائه شده توسط سون زر از جمله خرید و فروش طلای مجازی، تحویل فیزیکی طلا و سایر خدمات مرتبط است.</li>
                </ul>
            `
        },
        {
            id: 'registration',
            title: 'شرایط ثبت‌نام و عضویت',
            content: `
                <p>برای استفاده از خدمات سون زر، کاربران باید در وب‌سایت ثبت‌نام کنند و اطلاعات زیر را ارائه دهند:</p>
                <ul>
                    <li>نام و نام خانوادگی</li>
                    <li>شماره تلفن همراه</li>
                    <li>کد ملی</li>
                    <li>آدرس ایمیل (اختیاری)</li>
                </ul>
                <p>کاربران باید اطلاعات صحیح و به‌روز ارائه دهند و مسئولیت حفظ محرمانگی نام کاربری و رمز عبور خود را بر عهده دارند. سون زر حق دارد در صورت ارائه اطلاعات نادرست یا نقض قوانین و مقررات، حساب کاربری را مسدود کند.</p>
                <p>برای استفاده از برخی خدمات، احراز هویت کاربر الزامی است. احراز هویت شامل تأیید شماره تلفن همراه، کد ملی و در برخی موارد، ارائه تصویر مدارک شناسایی است.</p>
            `
        },
        {
            id: 'services',
            title: 'خدمات و نحوه استفاده',
            content: `
                <p>سون زر خدمات زیر را به کاربران ارائه می‌دهد:</p>
                <ul>
                    <li><strong>خرید و فروش طلای مجازی:</strong> کاربران می‌توانند با استفاده از تومان، طلا خریداری کنند و یا طلای خود را به تومان تبدیل کنند. قیمت خرید و فروش بر اساس قیمت لحظه‌ای بازار تعیین می‌شود.</li>
                    <li><strong>تحویل فیزیکی طلا:</strong> کاربران می‌توانند درخواست تبدیل طلای مجازی خود به طلای فیزیکی را ارائه دهند. هزینه ساخت و ارسال بر عهده کاربر است.</li>
                    <li><strong>انتقال طلا به سایر کاربران:</strong> کاربران می‌توانند طلای خود را به سایر کاربران سون زر منتقل کنند.</li>
                </ul>
                <p>استفاده از خدمات سون زر مستلزم رعایت قوانین و مقررات جاری کشور و شرایط مندرج در این صفحه است. هرگونه سوء استفاده از خدمات، منجر به مسدود شدن حساب کاربری و پیگرد قانونی خواهد شد.</p>
            `
        },
        {
            id: 'financial',
            title: 'شرایط مالی و کارمزدها',
            content: `
                <p>شرایط مالی و کارمزدهای سون زر به شرح زیر است:</p>
                <ul>
                    <li><strong>کارمزد خرید طلا:</strong> 0.5% از مبلغ تراکنش</li>
                    <li><strong>کارمزد فروش طلا:</strong> 0.5% از مبلغ تراکنش</li>
                    <li><strong>هزینه تحویل فیزیکی:</strong> بسته به نوع محصول، بین 2% تا 5% از ارزش طلا</li>
                    <li><strong>کارمزد انتقال طلا به سایر کاربران:</strong> 0.2% از ارزش طلای منتقل شده</li>
                </ul>
                <p>کلیه کارمزدها و هزینه‌ها قبل از انجام تراکنش به اطلاع کاربر می‌رسد و با تأیید کاربر، تراکنش انجام می‌شود. سون زر حق تغییر کارمزدها را با اطلاع‌رسانی قبلی به کاربران، برای خود محفوظ می‌دارد.</p>
                <p>حداقل مقدار خرید طلا ۱۰ سوت (۰٫۰۱ گرم) است و معادل تومانی آن بر اساس قیمت لحظه‌ای روز محاسبه می‌شود. حداقل مقدار برای تحویل فیزیکی بسته به نوع محصول متفاوت است.</p>
            `
        },
        {
            id: 'security',
            title: 'امنیت و نگهداری طلا',
            content: `
                <p>سون زر متعهد به حفظ امنیت سرمایه کاربران است و در این راستا، اقدامات زیر را انجام می‌دهد:</p>
                <ul>
                    <li>تمامی طلاهای خریداری شده توسط کاربران، به صورت فیزیکی در خزانه‌های استاندارد و تحت نظارت نهادهای قانونی نگهداری می‌شوند.</li>
                    <li>طلاهای نگهداری شده تحت پوشش بیمه کامل قرار دارند و در صورت بروز هرگونه حادثه، ارزش کامل طلا جبران می‌شود.</li>
                    <li>حسابرسی دوره‌ای توسط نهادهای نظارتی برای اطمینان از موجودی کامل طلا انجام می‌شود.</li>
                </ul>
                <p>کاربران می‌توانند در هر زمان، درخواست تحویل فیزیکی طلای خود را ارائه دهند یا آن را به تومان تبدیل کنند.</p>
            `
        },
        {
            id: 'liability',
            title: 'مسئولیت‌ها و محدودیت‌ها',
            content: `
                <p>مسئولیت‌ها و محدودیت‌های سون زر به شرح زیر است:</p>
                <ul>
                    <li>سون زر مسئولیت حفظ و نگهداری طلای خریداری شده توسط کاربران را بر عهده دارد و متعهد است در صورت درخواست کاربر، طلا را به صورت فیزیکی تحویل دهد یا معادل تومانی آن را پرداخت کند.</li>
                    <li>سون زر مسئولیتی در قبال نوسانات قیمت طلا در بازار ندارد و کاربران با آگاهی از ریسک‌های سرمایه‌گذاری در بازار طلا، اقدام به خرید و فروش می‌کنند.</li>
                    <li>در صورت بروز اختلال در سیستم‌های فنی یا قطعی اینترنت، سون زر تلاش خود را برای رفع مشکل در اسرع وقت انجام می‌دهد، اما مسئولیتی در قبال خسارات احتمالی ناشی از این اختلالات ندارد.</li>
                </ul>
                <p>کاربران موظف به رعایت قوانین و مقررات جاری کشور و شرایط مندرج در این صفحه هستند و مسئولیت هرگونه سوء استفاده از خدمات سون زر بر عهده کاربر است.</p>
            `
        },
        {
            id: 'changes',
            title: 'تغییرات در قوانین و مقررات',
            content: `
                <p>سون زر حق تغییر در قوانین و مقررات را برای خود محفوظ می‌دارد. در صورت اعمال تغییرات، موارد زیر رعایت می‌شود:</p>
                <ul>
                    <li>تغییرات با اطلاع‌رسانی قبلی به کاربران از طریق ایمیل یا پیامک انجام می‌شود.</li>
                    <li>نسخه به‌روز شده قوانین و مقررات در وب‌سایت منتشر می‌شود.</li>
                    <li>ادامه استفاده از خدمات پس از اعمال تغییرات، به معنای پذیرش شرایط جدید است.</li>
                </ul>
                <p>کاربران موظف هستند به صورت دوره‌ای، قوانین و مقررات را مطالعه کنند تا از تغییرات احتمالی مطلع شوند.</p>
            `
        },
        {
            id: 'contact',
            title: 'نحوه تماس و پشتیبانی',
            content: `
                <p>کاربران می‌توانند برای ارتباط با پشتیبانی سون زر، از روش‌های زیر استفاده کنند:</p>
                <ul>
                    <li><strong>تلفن:</strong> ۰۹۱۵۱۷۰۶۸۹۷</li>
                    <li><strong>ایمیل:</strong> support@7zar.com</li>
                    <li><strong>فرم تماس:</strong> در بخش "تماس با ما" وب‌سایت</li>
                    <li><strong>آدرس:</strong> چهار راه بیهق، طلافروشی صادقی منش</li>
                </ul>
                <p>پشتیبانی تلفنی از شنبه تا چهارشنبه از ساعت 9 الی 17 و پنجشنبه‌ها از ساعت 9 الی 13 پاسخگوی کاربران است. پشتیبانی آنلاین نیز به صورت 24 ساعته در خدمت کاربران است.</p>
            `
        }
    ];

    // Filter sections based on search term
    const filteredSections = searchTerm 
        ? sections.filter(section => 
            section.title.includes(searchTerm) || 
            section.content.includes(searchTerm)
          )
        : sections;

    return (
        <Layout>
            <div className="py-12 px-4">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold mb-4">قوانین و مقررات</h1>
                        <p className="text-slate-500 max-w-3xl mx-auto">
                            شرایط و ضوابط استفاده از خدمات سون زر
                        </p>
                    </div>

                    {/* Last updated */}
                    <div className="bg-slate-50 p-4 rounded-lg mb-8 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FaFileAlt className="text-slate-500" />
                            <span className="text-slate-700">آخرین به‌روزرسانی: 15 شهریور 1402</span>
                        </div>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="جستجو در قوانین..."
                                className="pr-9 py-2 pl-4 border border-slate-300 rounded-lg w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        </div>
                    </div>

                    {/* Table of contents */}
                    <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm mb-8">
                        <h2 className="text-xl font-bold mb-4">فهرست مطالب</h2>
                        <ul className="space-y-2">
                            {filteredSections.map((section) => (
                                <li key={section.id}>
                                    <a 
                                        href={`#${section.id}`} 
                                        className="text-[#b47d27] hover:underline flex items-center gap-2"
                                    >
                                        <span className="w-2 h-2 bg-[#b47d27] rounded-full"></span>
                                        {section.title}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Terms content */}
                    <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                        {filteredSections.length > 0 ? (
                            <div className="space-y-10">
                                {filteredSections.map((section) => (
                                    <div key={section.id} id={section.id} className="scroll-mt-24">
                                        <h2 className="text-xl font-bold mb-4 text-[#b47d27] pb-2 border-b border-slate-100">
                                            {section.title}
                                        </h2>
                                        <div 
                                            className="prose prose-slate max-w-none"
                                            dangerouslySetInnerHTML={{ __html: section.content }}
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-slate-500">نتیجه‌ای برای جستجوی شما یافت نشد.</p>
                                <button 
                                    className="text-[#b47d27] hover:underline mt-2"
                                    onClick={() => setSearchTerm('')}
                                >
                                    نمایش همه قوانین
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Related links */}
                    <div className="mt-8 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <p className="text-slate-500">
                            برای اطلاعات بیشتر با پشتیبانی تماس بگیرید: <a href="tel:+989151706897" className="text-[#b47d27]">۰۹۱۵۱۷۰۶۸۹۷</a>
                        </p>
                        <div className="flex gap-4">
                            <Link href="/privacy" className="text-[#b47d27] hover:underline">
                                حریم خصوصی
                            </Link>
                            <Link href="/contact" className="text-[#b47d27] hover:underline">
                                تماس با ما
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
