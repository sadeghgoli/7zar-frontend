"use client";
import './_index-hero-section.scss'
import Title from "@/components/elements/title/Title";
import Container from "@/components/elements/container/Container";
import {motion} from "motion/react"
import GoldPriceForm from "@/components/custom/forms/GoldPriceForm";
import CoinsSaleSection from '@/components/custom/coins/CoinsSaleSection';
import { FaChartLine, FaClock, FaMoneyBillWave, FaShieldAlt } from 'react-icons/fa';
import { BsCashCoin } from 'react-icons/bs';
import Script from "next/script";
import GoldChart from '@/components/gold/GoldChart';
import { RiExchangeDollarLine } from 'react-icons/ri';
import { MdSupportAgent } from 'react-icons/md';

const IndexHeroSection = () => {
    return (
        <>
            {/* Desktop Header */}
            <div className="desktop-header flex-col flex justify-center min-h-[800px] relative hidden lg:flex">
                <Container>
                    <div className="grid grid-cols-2">
                        <div className="">
                            <Title type={'h1'} classes="text-white font-bold mb-5 text-5xl ">با خرید طلا سرمایتو حفظ کن!</Title>
                            <p className="text-white text-2xl mt-3 my-4">
                                توی این بازاری که هر روز کلی قیمت ارز میریزه با خرید طلا دیگه نگران بی ارزش شدن سرمایت نباش!
                            </p>
                            <GoldPriceForm></GoldPriceForm>
                        </div>

                        <div className="hand absolute left-[200px] bottom-[550px]">
                            <div className="flex justify-center">
                                <motion.div
                                    transition={{
                                        repeat: Infinity,
                                        duration:5,
                                        repeatType: "reverse",
                                    }}
                                    animate={{
                                        x: 1,
                                        y: [50, 150],
                                    }}
                                >
                                    <img src="/img/goldbar.png" width={200} alt=""/>
                                </motion.div>
                            </div>
                        </div>
                        <img src="/img/hand.png" width={550} className="z-[1] absolute bottom-0 left-0 w-[550px]" alt=""/>
                    </div>
                </Container>
            </div>

            {/* Mobile Header */}
            <div className="mobile-header flex-col flex justify-center relative lg:hidden z-0">
                <div className="flex flex-col items-center justify-center relative p-3">
                    {/* Hand Section - Background layer */}
                    <div className="fixed inset-0 flex justify-center items-center">
                        <div className="relative">
                            {/* Gold positioned behind hand */}
                            <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 z-0">
                                <motion.div
                                    transition={{
                                        repeat: Infinity,
                                        duration:5,
                                        repeatType: "reverse",
                                    }}
                                    animate={{
                                        x: 1,
                                        y: [-60, 0],
                                    }}
                                >
                                    <img src="/img/goldbar.png" width={150} alt="طلای شمش"/>
                                </motion.div>
                            </div>
                            {/* Hand image */}
                            <img src="/img/hand.png" width={400} className="relative" alt="دست طلا"/>
                        </div>
                    </div>

                    {/* Content Section - Overlay with transparency */}
                    <div className="relative z-20 bg-black/20 backdrop-blur-sm w-full rounded-2xl p-3 mx-2 text-center mt-32 mb-3">
                        <Title type={'h1'} classes="text-white font-bold mb-5 text-3xl">با خرید طلا سرمایتو حفظ کن!</Title>
                        <p className="text-white/90 text-lg mt-3 my-4">
                            توی این بازاری که هر روز کلی قیمت ارز میریزه با خرید طلا دیگه نگران بی ارزش شدن سرمایت نباش!
                        </p>
                        <div className="mt-6">
                            <GoldPriceForm></GoldPriceForm>
                        </div>
                    </div>


                    <div className="relative z-20 bg-black/20 backdrop-blur-sm w-full rounded-2xl p-3 mx-2 text-center mb-3">
                        <CoinsSaleSection />
                    </div>

                    <div className="relative z-20 bg-black/20 backdrop-blur-sm w-full rounded-2xl p-3 mx-2 text-center mb-3">
                        <Container>
                            <Title type={'h2'} classes={'text-3xl font-bold text-white text-center mb-10'}>
                                چرا از سون زر طلا بخرم؟
                            </Title>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
                                <div className="border border-[#b47d27]/30 bg-white p-6 rounded-xl hover:shadow-lg transition-all">
                                    <div className="flex items-center mb-4">
                                        <div className="bg-[#b47d27]/10 p-3 rounded-full">
                                            <FaClock className="text-[#b47d27] text-2xl" />
                                        </div>
                                        <p className={'text-slate-800 text-xl mr-3 font-bold'}>
                                            24 ساعته
                                        </p>
                                    </div>
                                    <p className="text-slate-600 leading-relaxed">
                                در 24 ساعت شبانه روز میتوانید طلای آب شده خود را از سون زر خریداری کرده و سرمایه خود را در مقاطع حساس حفظ کنید.
                                    </p>
                                </div>
                                <div className="border border-[#b47d27]/30 bg-white p-6 rounded-xl hover:shadow-lg transition-all">
                                    <div className="flex items-center mb-4">
                                        <div className="bg-[#b47d27]/10 p-3 rounded-full">
                                            <FaMoneyBillWave className="text-[#b47d27] text-2xl" />
                                        </div>
                                        <p className={'text-slate-800 text-xl mr-3 font-bold'}>
                                            بدون اجرت
                                        </p>
                                    </div>
                                    <p className="text-slate-600 leading-relaxed">
                                طلای خود را با کارمزد شفاف و بدون اجرت و مالیات و کمیسیون فروشنده از سون زر بخرید.
                                    </p>
                                </div>
                                <div className="border border-[#b47d27]/30 bg-white p-6 rounded-xl hover:shadow-lg transition-all">
                                    <div className="flex items-center mb-4">
                                        <div className="bg-[#b47d27]/10 p-3 rounded-full">
                                            <FaShieldAlt className="text-[#b47d27] text-2xl" />
                                        </div>
                                        <p className={'text-slate-800 text-xl mr-3 font-bold'}>
                                            دارای مجوز
                                        </p>
                                    </div>
                                    <p className="text-slate-600 leading-relaxed">
                                سون زر بستری امن را برای کاربران همراه مجوز های معتبر فراهم کرده پس خیالت از خرید راحت باشه!
                                    </p>
                                </div>
                                <div className="border border-[#b47d27]/30 bg-white p-6 rounded-xl hover:shadow-lg transition-all">
                                    <div className="flex items-center mb-4">
                                        <div className="bg-[#b47d27]/10 p-3 rounded-full">
                                            <BsCashCoin className="text-[#b47d27] text-2xl" />
                                        </div>
                                        <p className={'text-slate-800 text-xl mr-3 font-bold'}>
                                            مبلغ دلخواه
                                        </p>
                                    </div>
                                    <p className="text-slate-600 leading-relaxed">
                                با هر مبلغی دوست دارید در سون زر طلا بخرید و سرمایه خود را حفظ کنید. (حداقل خرید ۱۰ سوت؛ معادل تومانی بر اساس قیمت روز)
                                    </p>
                                </div>
                            </div>
                            
                            {/* ویدیو آپارات */}
                            <div className="rounded-xl overflow-hidden mt-12 max-w-4xl mx-auto">
                                <div className="relative pb-2">
                                    <Title type={'h2'} classes={'text-2xl font-bold mb-4 text-white text-center'}>
                                ویدیوی آموزشی خرید طلا در سون زر
                                    </Title>
                                    <div id="53523451795"></div>
                                    <Script 
                                        strategy="lazyOnload"
                                        src="https://www.aparat.com/embed/qnqowe5?data[rnddiv]=53523451795&data[responsive]=yes&titleShow=true" 
                                    />
                                </div>
                            </div>
                        </Container>
                    </div>
                    
                    <div className="relative z-20 bg-black/20 backdrop-blur-sm w-full rounded-2xl p-3 mx-2 text-center mb-3">
                        <Title type={'h2'} classes={'text-3xl font-bold text-white text-center mb-10'}>
                            قیمت‌های لحظه‌ای طلا
                        </Title>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white p-6 rounded-xl shadow-md border-r-4 border-[#b47d27]">
                                <div className="flex justify-between items-center mb-4">
                                    <p className="text-lg font-bold text-slate-700">طلای 18 عیار</p>
                                    <div className="bg-green-50 text-green-600 text-xs px-2 py-1 rounded">+1.2%</div>
                                </div>
                                <div className="flex items-end gap-2">
                                    <p className="text-3xl font-bold text-[#b47d27]">65,555,000</p>
                                    <p className="text-slate-500 text-sm mb-1">تومان</p>
                                </div>
                                <p className="text-slate-500 text-sm mt-2">به ازای هر گرم</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-md border-r-4 border-[#b47d27]">
                                <div className="flex justify-between items-center mb-4">
                                    <p className="text-lg font-bold text-slate-700">طلای 24 عیار</p>
                                    <div className="bg-green-50 text-green-600 text-xs px-2 py-1 rounded">+1.5%</div>
                                </div>
                                <div className="flex items-end gap-2">
                                    <p className="text-3xl font-bold text-[#b47d27]">87,406,000</p>
                                    <p className="text-slate-500 text-sm mb-1">تومان</p>
                                </div>
                                <p className="text-slate-500 text-sm mt-2">به ازای هر گرم</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl shadow-md border-r-4 border-[#b47d27]">
                                <div className="flex justify-between items-center mb-4">
                                    <p className="text-lg font-bold text-slate-700">سکه تمام بهار آزادی</p>
                                    <div className="bg-green-50 text-green-600 text-xs px-2 py-1 rounded">+0.8%</div>
                                </div>
                                <div className="flex items-end gap-2">
                                    <p className="text-3xl font-bold text-[#b47d27]">436,850,000</p>
                                    <p className="text-slate-500 text-sm mb-1">تومان</p>
                                </div>
                                <p className="text-slate-500 text-sm mt-2">قیمت واحد</p>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl shadow-md">
                            <div className="mb-6">
                                <p className="text-xl font-bold">نمودار قیمت طلای 18 عیار</p>
                            </div>
                            <div className="sz-home">
                                <GoldChart />
                            </div>
                        </div>
                    </div>                


                    <div className="relative z-20 bg-black/20 backdrop-blur-sm w-full rounded-2xl p-3 mx-2 text-center mb-3">
                        <Container>
                            <div className="flex flex-col md:flex-row gap-10">
                                <div className="md:w-1/2">
                                    <Title type={'h2'} classes={'text-3xl font-bold mb-8 text-white'}>
                                مزایای خرید طلای مجازی در سون زر
                                    </Title>
                                    <p className="text-slate-600 leading-relaxed mb-6">
                                خرید طلای مجازی یکی از بهترین راه‌های سرمایه‌گذاری در بازار طلا بدون نگرانی از نگهداری فیزیکی آن است. با خرید طلای مجازی در سون زر، شما مالک طلای واقعی هستید اما نیازی به نگهداری فیزیکی آن ندارید.
                                    </p>
                                        
                                    <div className="space-y-4 mt-8">
                                        <div className="flex items-start">
                                            <div className="bg-[#b47d27]/10 p-2 rounded-full mt-1">
                                                <FaShieldAlt className="text-[#b47d27]" />
                                            </div>
                                            <div className="mr-4">
                                                <h4 className="font-bold text-lg mb-1">امنیت بالا</h4>
                                                <p className="text-slate-600">طلای شما در گاوصندوق‌های استاندارد و تحت نظارت نهادهای قانونی نگهداری می‌شود.</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-start">
                                            <div className="bg-[#b47d27]/10 p-2 rounded-full mt-1">
                                                <FaChartLine className="text-[#b47d27]" />
                                            </div>
                                            <div className="mr-4">
                                                <h4 className="font-bold text-lg mb-1">حفظ ارزش سرمایه</h4>
                                                <p className="text-slate-600">طلا همواره ارزش خود را در برابر تورم حفظ می‌کند و یک سرمایه‌گذاری مطمئن است.</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-start">
                                            <div className="bg-[#b47d27]/10 p-2 rounded-full mt-1">
                                                <RiExchangeDollarLine className="text-[#b47d27]" />
                                            </div>
                                            <div className="mr-4">
                                                <h4 className="font-bold text-lg mb-1">نقدشوندگی سریع</h4>
                                                <p className="text-slate-600">امکان فروش آنی طلای مجازی و دریافت وجه در کمترین زمان ممکن.</p>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-start">
                                            <div className="bg-[#b47d27]/10 p-2 rounded-full mt-1">
                                                <MdSupportAgent className="text-[#b47d27]" />
                                            </div>
                                            <div className="mr-4">
                                                <h4 className="font-bold text-lg mb-1">پشتیبانی 24 ساعته</h4>
                                                <p className="text-slate-600">تیم پشتیبانی ما در هر ساعت از شبانه‌روز آماده پاسخگویی به سؤالات شما است.</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="md:w-1/2 flex items-center justify-center">
                                    <div className="bg-gradient-to-br from-[#f0e6d2] to-[#f8f4e9] p-8 rounded-2xl shadow-lg max-w-md">
                                        <h3 className="text-2xl font-bold mb-6 text-center text-slate-800">شروع سرمایه‌گذاری</h3>
                                        <div className="space-y-6">
                                            <div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
                                                <div className="bg-[#b47d27]/10 w-10 h-10 rounded-full flex items-center justify-center text-[#b47d27] font-bold">1</div>
                                                <p className="mr-4 text-slate-700">ثبت‌نام و احراز هویت</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
                                                <div className="bg-[#b47d27]/10 w-10 h-10 rounded-full flex items-center justify-center text-[#b47d27] font-bold">2</div>
                                                <p className="mr-4 text-slate-700">شارژ حساب کاربری</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
                                                <div className="bg-[#b47d27]/10 w-10 h-10 rounded-full flex items-center justify-center text-[#b47d27] font-bold">3</div>
                                                <p className="mr-4 text-slate-700">خرید طلا به مقدار دلخواه</p>
                                            </div>
                                            <div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
                                                <div className="bg-[#b47d27]/10 w-10 h-10 rounded-full flex items-center justify-center text-[#b47d27] font-bold">4</div>
                                                <p className="mr-4 text-slate-700">مدیریت سرمایه در پنل کاربری</p>
                                            </div>
                                        </div>
                                        <button className="w-full bg-[#b47d27] text-white py-3 rounded-lg mt-8 hover:bg-[#a06c1e] transition-all font-bold">
                                            شروع کنید
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </Container>
                    </div>

                </div>
            </div>
        </>
    )
}

export default IndexHeroSection