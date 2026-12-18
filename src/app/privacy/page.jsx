"use client";
import { useState } from "react";
import { FaShieldAlt, FaSearch, FaLock, FaUserShield } from "react-icons/fa";
import Layout from "@/layouts/Nav";
import Link from "next/link";

export default function PrivacyPage() {
    const [searchTerm, setSearchTerm] = useState('');

    // Sections of privacy policy
    const sections = [
        {
            id: 'introduction',
            title: 'مقدمه',
            content: `
                <p>سون زر به حریم خصوصی کاربران خود احترام می‌گذارد و متعهد به حفاظت از اطلاعات شخصی آن‌ها است. این سیاست حریم خصوصی، نحوه جمع‌آوری، استفاده، افشا و حفاظت از اطلاعات شخصی کاربران را توضیح می‌دهد.</p>
                <p>با استفاده از وب‌سایت و خدمات سون زر، شما با شرایط مندرج در این سیاست حریم خصوصی موافقت می‌کنید. لطفاً این سیاست را با دقت مطالعه کنید.</p>
            `
        },
        {
            id: 'collection',
            title: 'اطلاعات جمع‌آوری شده',
            content: `
                <p>سون زر اطلاعات زیر را از کاربران جمع‌آوری می‌کند:</p>
                <h4 class="font-bold mt-4 mb-2">اطلاعات شخصی</h4>
                <ul>
                    <li><strong>اطلاعات هویتی:</strong> نام و نام خانوادگی، کد ملی، تاریخ تولد</li>
                    <li><strong>اطلاعات تماس:</strong> شماره تلفن همراه، آدرس ایمیل، آدرس پستی</li>
                    <li><strong>اطلاعات بانکی:</strong> شماره کارت بانکی، نام بانک</li>
                </ul>
                
                <h4 class="font-bold mt-4 mb-2">اطلاعات تراکنش</h4>
                <ul>
                    <li>تاریخ و زمان تراکنش‌ها</li>
                    <li>مبلغ و نوع تراکنش‌ها</li>
                    <li>موجودی حساب کاربری</li>
                </ul>
                
                <h4 class="font-bold mt-4 mb-2">اطلاعات فنی</h4>
                <ul>
                    <li>آدرس IP</li>
                    <li>نوع مرورگر و دستگاه</li>
                    <li>کوکی‌ها و شناسه‌های مشابه</li>
                    <li>اطلاعات مربوط به نحوه استفاده از وب‌سایت</li>
                </ul>
            `
        },
        {
            id: 'usage',
            title: 'نحوه استفاده از اطلاعات',
            content: `
                <p>سون زر از اطلاعات جمع‌آوری شده برای موارد زیر استفاده می‌کند:</p>
                <ul>
                    <li><strong>ارائه خدمات:</strong> فراهم کردن خدمات خرید و فروش طلای مجازی، تحویل فیزیکی طلا و سایر خدمات مرتبط</li>
                    <li><strong>احراز هویت:</strong> تأیید هویت کاربران برای جلوگیری از تقلب و سوء استفاده</li>
                    <li><strong>پردازش تراکنش‌ها:</strong> انجام تراکنش‌های مالی و ثبت سوابق آن‌ها</li>
                    <li><strong>ارتباط با کاربران:</strong> ارسال اطلاعیه‌ها، به‌روزرسانی‌ها و پاسخ به درخواست‌های پشتیبانی</li>
                    <li><strong>بهبود خدمات:</strong> تحلیل نحوه استفاده از وب‌سایت برای بهبود تجربه کاربری و توسعه خدمات جدید</li>
                    <li><strong>بازاریابی:</strong> ارسال اطلاعات مربوط به محصولات، خدمات و پیشنهادات ویژه (در صورت رضایت کاربر)</li>
                    <li><strong>رعایت قوانین:</strong> پیروی از الزامات قانونی و مقررات مربوطه</li>
                </ul>
            `
        },
        {
            id: 'sharing',
            title: 'اشتراک‌گذاری اطلاعات',
            content: `
                <p>سون زر اطلاعات شخصی کاربران را با اشخاص ثالث به اشتراک نمی‌گذارد، مگر در موارد زیر:</p>
                <ul>
                    <li><strong>ارائه‌دهندگان خدمات:</strong> شرکت‌هایی که به ما در ارائه خدمات کمک می‌کنند، مانند شرکت‌های پردازش پرداخت، خدمات پستی و شرکت‌های میزبانی وب</li>
                    <li><strong>شرکای تجاری:</strong> شرکت‌هایی که با ما همکاری می‌کنند تا خدمات مشترکی را ارائه دهند</li>
                    <li><strong>مراجع قانونی:</strong> در صورت الزام قانونی، حکم دادگاه یا درخواست مراجع ذی‌صلاح</li>
                    <li><strong>محافظت از حقوق:</strong> برای محافظت از حقوق، اموال یا امنیت سون زر، کاربران یا عموم مردم</li>
                </ul>
                <p>سون زر اطلاعات شخصی کاربران را برای اهداف تجاری به فروش نمی‌رساند.</p>
            `
        },
        {
            id: 'security',
            title: 'امنیت اطلاعات',
            content: `
                <p>سون زر اقدامات امنیتی مناسبی را برای محافظت از اطلاعات شخصی کاربران در برابر دسترسی غیرمجاز، افشا، تغییر یا تخریب اتخاذ می‌کند. این اقدامات شامل موارد زیر است:</p>
                <ul>
                    <li>استفاده از پروتکل SSL برای رمزگذاری اطلاعات در حال انتقال</li>
                    <li>ذخیره‌سازی رمزگذاری شده اطلاعات حساس مانند رمزهای عبور</li>
                    <li>محدود کردن دسترسی به اطلاعات شخصی به کارکنان مجاز</li>
                    <li>استفاده از فایروال‌ها و سیستم‌های تشخیص نفوذ</li>
                    <li>انجام آزمایش‌های امنیتی منظم</li>
                </ul>
                <p>با این حال، هیچ روش انتقال اطلاعات از طریق اینترنت یا روش ذخیره‌سازی الکترونیکی 100% امن نیست. ما تلاش می‌کنیم از اطلاعات شخصی شما محافظت کنیم، اما نمی‌توانیم امنیت مطلق را تضمین کنیم.</p>
            `
        },
        {
            id: 'cookies',
            title: 'کوکی‌ها و فناوری‌های مشابه',
            content: `
                <p>سون زر از کوکی‌ها و فناوری‌های مشابه برای جمع‌آوری اطلاعات و بهبود تجربه کاربری استفاده می‌کند. کوکی‌ها فایل‌های کوچکی هستند که در دستگاه کاربر ذخیره می‌شوند و اطلاعاتی را در مورد نحوه استفاده از وب‌سایت جمع‌آوری می‌کنند.</p>
                <p>ما از انواع زیر کوکی استفاده می‌کنیم:</p>
                <ul>
                    <li><strong>کوکی‌های ضروری:</strong> برای عملکرد اساسی وب‌سایت مورد نیاز هستند</li>
                    <li><strong>کوکی‌های عملکردی:</strong> به ما کمک می‌کنند عملکرد و طراحی وب‌سایت را بهبود بخشیم</li>
                    <li><strong>کوکی‌های تحلیلی:</strong> به ما کمک می‌کنند نحوه استفاده کاربران از وب‌سایت را درک کنیم</li>
                    <li><strong>کوکی‌های تبلیغاتی:</strong> برای ارائه تبلیغات مرتبط استفاده می‌شوند</li>
                </ul>
                <p>کاربران می‌توانند کوکی‌ها را از طریق تنظیمات مرورگر خود مدیریت کنند. با این حال، غیرفعال کردن کوکی‌ها ممکن است برخی از ویژگی‌های وب‌سایت را غیرفعال کند.</p>
            `
        },
        {
            id: 'rights',
            title: 'حقوق کاربران',
            content: `
                <p>کاربران سون زر از حقوق زیر در رابطه با اطلاعات شخصی خود برخوردار هستند:</p>
                <ul>
                    <li><strong>دسترسی:</strong> دریافت نسخه‌ای از اطلاعات شخصی که ما در مورد شما نگهداری می‌کنیم</li>
                    <li><strong>تصحیح:</strong> اصلاح اطلاعات نادرست یا ناقص</li>
                    <li><strong>حذف:</strong> درخواست حذف اطلاعات شخصی در شرایط خاص</li>
                    <li><strong>محدودیت پردازش:</strong> درخواست محدود کردن پردازش اطلاعات شخصی در شرایط خاص</li>
                    <li><strong>اعتراض به پردازش:</strong> اعتراض به پردازش اطلاعات شخصی در شرایط خاص</li>
                    <li><strong>قابلیت حمل داده‌ها:</strong> دریافت اطلاعات شخصی در قالبی قابل استفاده و انتقال آن به سرویس دیگر</li>
                </ul>
                <p>برای اعمال هر یک از این حقوق، لطفاً با پشتیبانی سون زر تماس بگیرید.</p>
            `
        },
        {
            id: 'children',
            title: 'اطلاعات کودکان',
            content: `
                <p>خدمات سون زر برای افراد زیر 18 سال در نظر گرفته نشده است. ما آگاهانه اطلاعات شخصی از کودکان زیر 18 سال جمع‌آوری نمی‌کنیم. اگر متوجه شویم که اطلاعات شخصی از کودکی زیر 18 سال جمع‌آوری شده است، اقدامات لازم را برای حذف این اطلاعات انجام خواهیم داد.</p>
                <p>اگر باور دارید که ما اطلاعاتی از کودکی زیر 18 سال جمع‌آوری کرده‌ایم، لطفاً با ما تماس بگیرید تا اقدامات مناسب را انجام دهیم.</p>
            `
        },
        {
            id: 'changes',
            title: 'تغییرات در سیاست حریم خصوصی',
            content: `
                <p>سون زر ممکن است این سیاست حریم خصوصی را به صورت دوره‌ای به‌روزرسانی کند. در صورت اعمال تغییرات اساسی، موارد زیر رعایت می‌شود:</p>
                <ul>
                    <li>اطلاع‌رسانی به کاربران از طریق ایمیل یا اعلان در وب‌سایت</li>
                    <li>انتشار نسخه به‌روز شده سیاست حریم خصوصی در وب‌سایت</li>
                    <li>ذکر تاریخ آخرین به‌روزرسانی در بالای صفحه</li>
                </ul>
                <p>ادامه استفاده از خدمات پس از اعمال تغییرات، به معنای پذیرش سیاست حریم خصوصی جدید است. کاربران موظف هستند به صورت دوره‌ای، این سیاست را مطالعه کنند تا از تغییرات احتمالی مطلع شوند.</p>
            `
        },
        {
            id: 'contact',
            title: 'تماس با ما',
            content: `
                <p>اگر سؤالی در مورد این سیاست حریم خصوصی یا نحوه پردازش اطلاعات شخصی خود دارید، لطفاً با ما تماس بگیرید:</p>
                <ul>
                    <li><strong>ایمیل:</strong> privacy@7zar.ir</li>
                    <li><strong>تلفن:</strong> 021-12345678</li>
                    <li><strong>آدرس:</strong> تهران، خیابان ولیعصر، بالاتر از میدان ونک، برج سون زر، طبقه 10</li>
                </ul>
                <p>ما به تمامی سؤالات و نگرانی‌های شما در اسرع وقت پاسخ خواهیم داد.</p>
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
                        <h1 className="text-3xl font-bold mb-4">سیاست حریم خصوصی</h1>
                        <p className="text-slate-500 max-w-3xl mx-auto">
                            نحوه جمع‌آوری، استفاده، افشا و حفاظت از اطلاعات شخصی کاربران
                        </p>
                    </div>

                    {/* Last updated */}
                    <div className="bg-slate-50 p-4 rounded-lg mb-8 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <FaShieldAlt className="text-slate-500" />
                            <span className="text-slate-700">آخرین به‌روزرسانی: 15 شهریور 1402</span>
                        </div>
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="جستجو در سیاست حریم خصوصی..."
                                className="pr-9 py-2 pl-4 border border-slate-300 rounded-lg w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <FaSearch className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        </div>
                    </div>

                    {/* Summary cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-4">
                                <FaShieldAlt />
                            </div>
                            <h3 className="font-bold mb-2">حفاظت از اطلاعات</h3>
                            <p className="text-slate-600 text-sm">
                                ما از اطلاعات شخصی شما با استفاده از اقدامات امنیتی پیشرفته محافظت می‌کنیم.
                            </p>
                        </div>
                        
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-4">
                                <FaUserShield />
                            </div>
                            <h3 className="font-bold mb-2">کنترل اطلاعات</h3>
                            <p className="text-slate-600 text-sm">
                                شما کنترل کاملی بر اطلاعات شخصی خود دارید و می‌توانید به آن‌ها دسترسی داشته باشید، آن‌ها را اصلاح یا حذف کنید.
                            </p>
                        </div>
                        
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center text-purple-500 mb-4">
                                <FaLock />
                            </div>
                            <h3 className="font-bold mb-2">عدم فروش اطلاعات</h3>
                            <p className="text-slate-600 text-sm">
                                ما اطلاعات شخصی شما را برای اهداف تجاری به فروش نمی‌رسانیم.
                            </p>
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

                    {/* Privacy content */}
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
                                    نمایش کل سیاست حریم خصوصی
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Related links */}
                    <div className="mt-8 flex flex-col md:flex-row gap-4 justify-between items-center">
                        <p className="text-slate-500">
                            برای اطلاعات بیشتر با ما تماس بگیرید: <a href="mailto:privacy@7zar.ir" className="text-[#b47d27]">privacy@7zar.ir</a>
                        </p>
                        <div className="flex gap-4">
                            <Link href="/terms" className="text-[#b47d27] hover:underline">
                                قوانین و مقررات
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
