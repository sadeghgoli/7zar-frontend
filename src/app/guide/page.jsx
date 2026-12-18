"use client";
import { FaUserPlus, FaWallet, FaShoppingCart, FaDonate, FaTruck, FaHeadset, FaArrowLeft } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import Layout from "@/layouts/Nav";
import Link from "next/link";

const steps = [
    {
        step: 1,
        title: "ثبت‌نام و احراز هویت",
        icon: <FaUserPlus className="text-white text-2xl" />,
        description: "ابتدا در وب‌سایت سون زر ثبت‌نام کنید. شماره تلفن همراه خود را وارد کرده و پس از دریافت کد تایید، اطلاعات هویتی خود را تکمیل کنید.",
        details: [
            "وارد کردن شماره تلفن همراه",
            "دریافت کد تایید و وارد کردن آن",
            "تکمیل اطلاعات هویتی (نام، نام خانوادگی، کد ملی)",
            "ثبت‌نام نهایی و ایجاد حساب کاربری"
        ]
    },
    {
        step: 2,
        title: "شارژ کیف پول",
        icon: <FaWallet className="text-white text-2xl" />,
        description: "پس از ثبت‌نام، باید کیف پول تومانی خود را شارژ کنید. می‌توانید از طریق درگاه بانکی، هر مبلغی که تمایل دارید به حساب خود واریز کنید.",
        details: [
            "ورود به پنل کاربری",
            "انتخاب گزینه افزایش موجودی",
            "وارد کردن مبلغ مورد نظر",
            "پرداخت از طریق درگاه بانکی"
        ]
    },
    {
        step: 3,
        title: "خرید طلا",
        icon: <FaShoppingCart className="text-white text-2xl" />,
        description: "حالا می‌توانید با استفاده از موجودی تومانی خود، طلا خریداری کنید. مبلغ مورد نظر خود را وارد کنید تا به همان میزان طلا به کیف پول طلای شما اضافه شود.",
        details: [
            "انتخاب گزینه خرید طلا",
            "وارد کردن مبلغ به تومان یا مقدار طلا به گرم",
            "مشاهده قیمت لحظه‌ای و کارمزد",
            "تایید و انجام خرید"
        ]
    },
    {
        step: 4,
        title: "مدیریت سرمایه",
        icon: <FaDonate className="text-white text-2xl" />,
        description: "می‌توانید در هر زمان که تمایل داشتید، طلای خود را بفروشید و به تومان تبدیل کنید. همچنین امکان انتقال طلا به سایر کاربران سون زر نیز وجود دارد.",
        details: [
            "فروش طلا و تبدیل به تومان در هر زمان",
            "انتقال طلا به سایر کاربران",
            "مشاهده تاریخچه کامل تراکنش‌ها",
            "مدیریت هوشمند سرمایه"
        ]
    },
    {
        step: 5,
        title: "تحویل فیزیکی طلا",
        icon: <FaTruck className="text-white text-2xl" />,
        description: "هر زمان که تمایل داشتید، می‌توانید طلای مجازی خود را به صورت فیزیکی تحویل بگیرید. سون زر انواع سکه، شمش و زیورآلات را ارائه می‌دهد.",
        details: [
            "ثبت درخواست تحویل فیزیکی از پنل کاربری",
            "انتخاب نوع محصول (سکه، شمش، زیورآلات)",
            "پرداخت هزینه ساخت و ارسال",
            "دریافت طلا در آدرس مورد نظر"
        ]
    },
    {
        step: 6,
        title: "پشتیبانی ۲۴ ساعته",
        icon: <FaHeadset className="text-white text-2xl" />,
        description: "تیم پشتیبانی سون زر به صورت ۲۴ ساعته آماده پاسخگویی به سوالات و مشکلات شماست.",
        details: [
            "پشتیبانی تلفنی در ساعات اداری",
            "پشتیبانی آنلاین از طریق فرم تماس",
            "پاسخگویی به ایمیل‌های پشتیبانی",
            "راهنمای جامع در وب‌سایت"
        ]
    }
];

const tips = [
    "قبل از سرمایه‌گذاری، قوانین و مقررات سون زر را مطالعه کنید.",
    "برای امنیت بیشتر، از رمز عبور قوی استفاده کنید.",
    "می‌توانید با مبالغ کم شروع کنید و به تدریج سرمایه خود را افزایش دهید.",
    "قیمت طلا را به صورت لحظه‌ای در وب‌سایت سون زر دنبال کنید.",
    "برای دریافت مشاوره، با تیم پشتیبانی تماس بگیرید."
];

export default function GuidePage() {
    return (
        <Layout>
            <div className="py-12 px-4">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold mb-4">راهنمای خرید طلا از سون زر</h1>
                        <p className="text-slate-500 max-w-3xl mx-auto">
                            در این صفحه قدم به قدم با نحوه خرید و فروش طلا در سون زر آشنا می‌شوید
                        </p>
                    </div>

                    <div className="space-y-8 mb-12">
                        {steps.map((item) => (
                            <div key={item.step} className="relative">
                                <div className="flex flex-col md:flex-row gap-6 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                                    <div className="flex md:flex-col items-center md:text-center shrink-0">
                                        <div className="w-14 h-14 bg-gradient-to-br from-[#b47d27] to-[#d4a04f] rounded-full flex items-center justify-center shadow-lg">
                                            {item.icon}
                                        </div>
                                        <div className="mr-3 md:mr-0 md:mt-2 bg-[#b47d27] text-white text-sm font-bold rounded-full w-7 h-7 flex items-center justify-center">
                                            {item.step}
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <h2 className="text-xl font-bold mb-3">{item.title}</h2>
                                        <p className="text-slate-600 mb-4">{item.description}</p>
                                        <ul className="space-y-2">
                                            {item.details.map((detail, idx) => (
                                                <li key={idx} className="flex items-center gap-2 text-slate-700">
                                                    <span className="w-1.5 h-1.5 bg-[#b47d27] rounded-full shrink-0"></span>
                                                    {detail}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                                {item.step < steps.length && (
                                    <div className="hidden md:flex justify-center absolute -bottom-6 left-0 right-0 z-10">
                                        <div className="w-10 h-10 bg-white border-2 border-[#b47d27]/20 rounded-full flex items-center justify-center">
                                            <FaArrowLeft className="text-[#b47d27]" />
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="bg-[#b47d27]/5 rounded-xl p-8 mb-8">
                        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                            <BsCoin className="text-[#b47d27]" />
                            نکات مهم
                        </h2>
                        <ul className="space-y-3">
                            {tips.map((tip, idx) => (
                                <li key={idx} className="flex items-start gap-2 text-slate-700">
                                    <span className="w-5 h-5 bg-[#b47d27]/10 rounded-full flex items-center justify-center shrink-0 mt-0.5">
                                        <span className="text-[#b47d27] text-xs font-bold">{idx + 1}</span>
                                    </span>
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] rounded-xl p-8 text-white text-center">
                        <h2 className="text-2xl font-bold mb-4">آماده شروع هستید؟</h2>
                        <p className="mb-6 text-white/90">همین حالا ثبت‌نام کنید و سرمایه‌گذاری در طلا را آغاز کنید</p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link href="/login" className="inline-block bg-white text-[#b47d27] px-8 py-3 rounded-lg font-bold hover:bg-white/90 transition-colors">
                                ثبت‌نام کنید
                            </Link>
                            <Link href="/faq" className="inline-block border border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white/10 transition-colors">
                                سوالات متداول
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
