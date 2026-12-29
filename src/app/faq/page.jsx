"use client";
import { useState } from "react";
import { FaChevronDown, FaChevronUp, FaSearch } from "react-icons/fa";
import Layout from "@/layouts/Nav";

const faqs = [
    {
        category: "ثبت‌نام و احراز هویت",
        items: [
            {
                q: "چگونه در سون زر ثبت‌نام کنم؟",
                a: "برای ثبت‌نام در سون زر، کافی است شماره تلفن همراه خود را وارد کنید. پس از دریافت کد تایید و وارد کردن اطلاعات هویتی خود، حساب کاربری شما ایجاد می‌شود."
            },
            {
                q: "شرایط احراز هویت چیست؟",
                a: "برای استفاده از تمامی خدمات سون زر، احراز هویت الزامی است. شما باید کد ملی و اطلاعات هویتی خود را به درستی وارد کنید. در برخی موارد، ممکن است نیاز به ارسال تصویر مدارک شناسایی باشد."
            },
            {
                q: "آیا می‌توانم بیش از یک حساب کاربری داشته باشم؟",
                a: "خیر، هر کاربر فقط می‌تواند یک حساب کاربری در سون زر داشته باشد. داشتن چند حساب کاربری خلاف قوانین سون زر است."
            }
        ]
    },
    {
        category: "خرید و فروش طلا",
        items: [
            {
                q: "حداقل میزان خرید طلا چقدر است؟",
                a: "حداقل مقدار خرید طلا در سون زر ۱۰ سوت (۰٫۰۱ گرم) است و معادل تومانی آن بر اساس قیمت لحظه‌ای روز در صفحه خرید و فروش نمایش داده می‌شود."
            },
            {
                q: "قیمت طلا چگونه تعیین می‌شود؟",
                a: "قیمت طلا در سون زر بر اساس قیمت لحظه‌ای بازار و با توجه به نرخ اونس جهانی طلا و قیمت تومان تعیین می‌شود. قیمت‌ها به صورت لحظه‌ای به‌روزرسانی می‌شوند."
            },
            {
                q: "کارمزد خرید و فروش چقدر است؟",
                a: "کارمزد خرید طلا ۰.۵٪ و کارمزد فروش طلا ۰.۵٪ از مبلغ تراکنش است. تمامی کارمزدها قبل از انجام تراکنش به شما نمایش داده می‌شود."
            },
            {
                q: "آیا می‌توانم طلای خریداری شده را به صورت فیزیکی تحویل بگیرم؟",
                a: "بله، شما می‌توانید درخواست تحویل فیزیکی طلای خود را به صورت سکه، شمش یا زیورآلات از طریق پنل کاربری ثبت کنید. هزینه ساخت و ارسال بر عهده کاربر است."
            }
        ]
    },
    {
        category: "کیف پول و تراکنش‌ها",
        items: [
            {
                q: "کیف پول طلا و تومان چیست؟",
                a: "پس از ثبت‌نام، دو کیف پول برای شما ایجاد می‌شود: کیف پول طلا (میزان طلای شما به گرم) و کیف پول تومان (موجودی ریالی شما). تمامی تراکنش‌های خرید و فروش از طریق این کیف پول‌ها انجام می‌شود."
            },
            {
                q: "چگونه موجودی خود را افزایش دهم؟",
                a: "برای افزایش موجودی تومان، می‌توانید از طریق درگاه بانکی و با استفاده از کارت‌های عضو شتاب، وجه مورد نظر را به حساب خود واریز کنید."
            },
            {
                q: "مدت زمان واریز و برداشت چقدر است؟",
                a: "واریز وجه به حساب سون زر بلافاصله انجام می‌شود. برداشت وجه نیز معمولاً در کمتر از ۲۴ ساعت کاری به حساب بانکی شما واریز می‌شود."
            }
        ]
    },
    {
        category: "امنیت و پشتیبانی",
        items: [
            {
                q: "امنیت سرمایه من چگونه تضمین می‌شود؟",
                a: "تمامی طلاهای خریداری شده توسط کاربران، به صورت فیزیکی در خزانه‌های استاندارد و تحت نظارت نهادهای قانونی نگهداری می‌شوند. همچنین طلاهای نگهداری شده تحت پوشش بیمه کامل قرار دارند."
            },
            {
                q: "چگونه می‌توانم با پشتیبانی تماس بگیرم؟",
                a: "شما می‌توانید از طریق شماره تماس ۰۹۱۵۱۷۰۶۸۹۷، ایمیل support@7zar.com و یا فرم تماس در وب‌سایت با پشتیبانی ارتباط برقرار کنید."
            },
            {
                q: "ساعت پاسخگویی پشتیبانی چگونه است؟",
                a: "پشتیبانی تلفنی از شنبه تا چهارشنبه از ساعت ۹ الی ۱۷ و پنجشنبه‌ها از ساعت ۹ الی ۱۳ پاسخگوی شماست."
            }
        ]
    }
];

export default function FAQPage() {
    const [openItems, setOpenItems] = useState({});
    const [searchTerm, setSearchTerm] = useState("");

    const toggleItem = (catIdx, itemIdx) => {
        setOpenItems(prev => ({
            ...prev,
            [`${catIdx}-${itemIdx}`]: !prev[`${catIdx}-${itemIdx}`]
        }));
    };

    const filteredFaqs = searchTerm
        ? faqs.map(cat => ({
            ...cat,
            items: cat.items.filter(item =>
                item.q.includes(searchTerm) || item.a.includes(searchTerm)
            )
        })).filter(cat => cat.items.length > 0)
        : faqs;

    return (
        <Layout>
            <div className="py-12 px-4">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold mb-4">سوالات متداول</h1>
                        <p className="text-slate-500 max-w-2xl mx-auto">
                            پاسخ به پرتکرارترین سوالات کاربران درباره سون زر
                        </p>
                    </div>

                    <div className="relative mb-8 max-w-md mx-auto">
                        <input
                            type="text"
                            placeholder="جستجو در سوالات..."
                            className="w-full pr-10 py-3 border border-slate-300 rounded-xl"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <FaSearch className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    </div>

                    {filteredFaqs.length > 0 ? (
                        filteredFaqs.map((category, catIdx) => (
                            <div key={catIdx} className="mb-10">
                                <h2 className="text-xl font-bold mb-6 text-[#b47d27] border-r-4 border-[#b47d27] pr-4">
                                    {category.category}
                                </h2>
                                <div className="space-y-3">
                                    {category.items.map((item, itemIdx) => {
                                        const key = `${catIdx}-${itemIdx}`;
                                        const isOpen = openItems[key];
                                        return (
                                            <div key={itemIdx} className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm">
                                                <button
                                                    className="w-full flex items-center justify-between p-4 text-right"
                                                    onClick={() => toggleItem(catIdx, itemIdx)}
                                                >
                                                    <span className="font-medium text-slate-800">{item.q}</span>
                                                    {isOpen ? <FaChevronUp className="text-[#b47d27] shrink-0 mr-2" /> : <FaChevronDown className="text-[#b47d27] shrink-0 mr-2" />}
                                                </button>
                                                {isOpen && (
                                                    <div className="px-4 pb-4 text-slate-600 border-t border-slate-100 pt-3">
                                                        {item.a}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-slate-500 mb-4">نتیجه‌ای برای جستجوی شما یافت نشد.</p>
                            <button className="text-[#b47d27] hover:underline" onClick={() => setSearchTerm("")}>
                                نمایش همه سوالات
                            </button>
                        </div>
                    )}

                    <div className="bg-[#b47d27]/5 rounded-xl p-8 text-center mt-8">
                        <h2 className="text-xl font-bold mb-2">پاسخ سوال خود را پیدا نکردید؟</h2>
                        <p className="text-slate-600 mb-4">با تیم پشتیبانی سون زر در ارتباط باشید</p>
                        <a href="/contact" className="inline-block bg-[#b47d27] text-white px-6 py-3 rounded-lg font-medium hover:bg-[#a06c1e] transition-colors">
                            تماس با پشتیبانی
                        </a>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
