"use client";
import { useState } from "react";
import { FaExchangeAlt, FaChartLine, FaShieldAlt, FaWallet, FaArrowRight, FaCheck, FaCoins } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import Layout from "@/layouts/Nav";
import Link from "next/link";
import { Button } from "@/components/elements/button/Button";

export default function TalaydarIntegrationPage() {
    const [isConnected, setIsConnected] = useState(false);
    const [talaydarBalance, setTalaydarBalance] = useState(0);
    const [transferAmount, setTransferAmount] = useState("");
    const [showSuccess, setShowSuccess] = useState(false);
    
    // Mock function to simulate connecting to Talaydar
    const handleConnect = () => {
        // In a real application, this would connect to the Talaydar API
        setTimeout(() => {
            setIsConnected(true);
            setTalaydarBalance(2.75); // Mock balance in grams
        }, 1000);
    };
    
    // Mock function to simulate transferring gold
    const handleTransfer = (e) => {
        e.preventDefault();
        
        if (!transferAmount || parseFloat(transferAmount) <= 0 || parseFloat(transferAmount) > talaydarBalance) {
            return;
        }
        
        // In a real application, this would call the Talaydar API to transfer gold
        setTimeout(() => {
            setTalaydarBalance(prev => parseFloat((prev - parseFloat(transferAmount)).toFixed(2)));
            setTransferAmount("");
            setShowSuccess(true);
            
            // Hide success message after 5 seconds
            setTimeout(() => {
                setShowSuccess(false);
            }, 5000);
        }, 1500);
    };

    return (
        <Layout title="اتصال به اکسپر | سون زر" description="انتقال و سرمایه‌گذاری طلای اکسپر در سون زر">
            {/* Hero section */}
            <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] py-20 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="flex items-center mb-6">
                                <div className="bg-white/10 p-3 rounded-lg">
                                    <BsCoin className="text-white text-2xl" />
                                </div>
                                <div className="bg-white/10 p-3 rounded-lg mx-2">
                                    <FaExchangeAlt className="text-white text-2xl" />
                                </div>
                                <div className="bg-white/10 p-3 rounded-lg">
                                    <span className="text-white text-2xl font-bold">اکسپر</span>
                                </div>
                            </div>
                            <h1 className="text-4xl font-bold mb-6 text-white">انتقال طلای اکسپر به سون زر</h1>
                            <p className="text-lg mb-8 text-white/90">
                                اکنون می‌توانید طلای خود را از پلتفرم اکسپر به سون زر منتقل کنید و از مزایای متنوع سرمایه‌گذاری، تحویل فیزیکی و خدمات ویژه ما بهره‌مند شوید.
                            </p>
                            {!isConnected && (
                                <Button 
                                    onClick={handleConnect}
                                    classes="py-3 px-6 font-bold bg-white text-[#b47d27] hover:bg-white/90 transition-all"
                                >
                                    اتصال به حساب اکسپر
                                </Button>
                            )}
                        </div>
                        <div className="hidden lg:block">
                            <div className="relative">
                                <div className="absolute -top-6 -left-6 w-20 h-20 border-4 border-white/30 rounded-full"></div>
                                <div className="absolute -bottom-6 -right-6 w-16 h-16 border-2 border-white/30 rounded-full"></div>
                                <img 
                                    src="/img/goldbar.png" 
                                    alt="انتقال طلا" 
                                    className="w-full max-w-md mx-auto rounded-xl"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main content */}
            <div className="py-16 px-4">
                <div className="max-w-6xl mx-auto">
                    {/* Benefits */}
                    <div className="mb-16">
                        <h2 className="text-2xl font-bold mb-10 text-center">چرا باید طلای اکسپر را به سون زر منتقل کنید؟</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            <div className="bg-white p-6 rounded-xl shadow-md text-center">
                                <div className="w-16 h-16 bg-[#b47d27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FaChartLine className="text-[#b47d27] text-2xl" />
                                </div>
                                <h3 className="text-lg font-bold mb-2">بازدهی بیشتر</h3>
                                <p className="text-slate-500">
                                    با انتقال طلای خود به سون زر، از بازدهی بالاتر و فرصت‌های سرمایه‌گذاری متنوع بهره‌مند شوید.
                                </p>
                            </div>
                            
                            <div className="bg-white p-6 rounded-xl shadow-md text-center">
                                <div className="w-16 h-16 bg-[#b47d27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FaShieldAlt className="text-[#b47d27] text-2xl" />
                                </div>
                                <h3 className="text-lg font-bold mb-2">امنیت بالاتر</h3>
                                <p className="text-slate-500">
                                    طلای شما با پشتوانه فیزیکی و تحت نظارت نهادهای قانونی، با بالاترین استانداردهای امنیتی نگهداری می‌شود.
                                </p>
                            </div>
                            
                            <div className="bg-white p-6 rounded-xl shadow-md text-center">
                                <div className="w-16 h-16 bg-[#b47d27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FaWallet className="text-[#b47d27] text-2xl" />
                                </div>
                                <h3 className="text-lg font-bold mb-2">خدمات متنوع</h3>
                                <p className="text-slate-500">
                                    امکان تحویل فیزیکی طلا، تبدیل به جواهرات، هدیه دادن و استفاده از کارت‌های هدیه طلایی.
                                </p>
                            </div>
                            
                            <div className="bg-white p-6 rounded-xl shadow-md text-center">
                                <div className="w-16 h-16 bg-[#b47d27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <FaCoins className="text-[#b47d27] text-2xl" />
                                </div>
                                <h3 className="text-lg font-bold mb-2">بدون کارمزد</h3>
                                <p className="text-slate-500">
                                    انتقال طلا از اکسپر به سون زر بدون کارمزد و با حفظ ارزش کامل طلای شما انجام می‌شود.
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    {/* Transfer section */}
                    <div className="mb-16">
                        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                            <div className="bg-slate-50 p-6 border-b border-slate-100">
                                <h2 className="text-2xl font-bold">انتقال طلا</h2>
                                <p className="text-slate-500">
                                    طلای خود را از اکسپر به سون زر منتقل کنید
                                </p>
                            </div>
                            
                            <div className="p-6">
                                {!isConnected ? (
                                    <div className="text-center py-10">
                                        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <FaExchangeAlt className="text-slate-400 text-2xl" />
                                        </div>
                                        <h3 className="text-xl font-bold mb-2">اتصال به اکسپر</h3>
                                        <p className="text-slate-500 mb-6 max-w-md mx-auto">
                                            برای انتقال طلا، ابتدا باید به حساب اکسپر خود متصل شوید. با کلیک بر روی دکمه زیر، فرآیند اتصال را شروع کنید.
                                        </p>
                                        <Button 
                                            onClick={handleConnect}
                                            classes="py-3 px-6 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                        >
                                            اتصال به حساب اکسپر
                                        </Button>
                                    </div>
                                ) : (
                                    <div>
                                        {showSuccess && (
                                            <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-lg mb-6 flex items-center">
                                                <FaCheck className="ml-2" />
                                                <span>انتقال با موفقیت انجام شد! طلای شما به حساب سون زر اضافه شد.</span>
                                            </div>
                                        )}
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            <div>
                                                <div className="bg-slate-50 p-4 rounded-lg mb-6">
                                                    <div className="text-sm text-slate-500 mb-1">موجودی طلای شما در اکسپر</div>
                                                    <div className="text-2xl font-bold flex items-center">
                                                        <BsCoin className="text-[#b47d27] ml-2" />
                                                        {talaydarBalance} گرم
                                                    </div>
                                                </div>
                                                
                                                <form onSubmit={handleTransfer}>
                                                    <div className="mb-4">
                                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                                            مقدار طلا برای انتقال (گرم)
                                                        </label>
                                                        <input
                                                            type="number"
                                                            step="0.01"
                                                            min="0.01"
                                                            max={talaydarBalance}
                                                            value={transferAmount}
                                                            onChange={(e) => setTransferAmount(e.target.value)}
                                                            className="w-full border border-slate-300 rounded-lg p-3"
                                                            placeholder="مقدار طلا را وارد کنید"
                                                            required
                                                        />
                                                        <div className="text-xs text-slate-500 mt-1">
                                                            حداقل مقدار: 0.01 گرم | حداکثر مقدار: {talaydarBalance} گرم
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="mb-6">
                                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                                            مقصد
                                                        </label>
                                                        <div className="border border-slate-300 rounded-lg p-3 bg-slate-50 flex items-center">
                                                            <BsCoin className="text-[#b47d27] ml-2" />
                                                            <span>کیف پول سون زر</span>
                                                        </div>
                                                    </div>
                                                    
                                                    <Button 
                                                        type="submit"
                                                        classes="w-full py-3 px-6 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                                        disabled={!transferAmount || parseFloat(transferAmount) <= 0 || parseFloat(transferAmount) > talaydarBalance}
                                                    >
                                                        انتقال طلا
                                                    </Button>
                                                </form>
                                            </div>
                                            
                                            <div className="bg-slate-50 p-6 rounded-xl">
                                                <h3 className="text-lg font-bold mb-4">جزئیات انتقال</h3>
                                                <ul className="space-y-4">
                                                    <li className="flex justify-between">
                                                        <span className="text-slate-500">مقدار انتقال</span>
                                                        <span className="font-bold">{transferAmount ? `${transferAmount} گرم` : '0 گرم'}</span>
                                                    </li>
                                                    <li className="flex justify-between">
                                                        <span className="text-slate-500">ارزش تقریبی</span>
                                                        <span className="font-bold">{transferAmount ? `${(parseFloat(transferAmount) * 26500000).toLocaleString()} تومان` : '0 تومان'}</span>
                                                    </li>
                                                    <li className="flex justify-between">
                                                        <span className="text-slate-500">کارمزد انتقال</span>
                                                        <span className="font-bold text-green-600">رایگان</span>
                                                    </li>
                                                    <li className="border-t border-slate-200 pt-4 flex justify-between">
                                                        <span className="font-bold">مجموع</span>
                                                        <span className="font-bold">{transferAmount ? `${transferAmount} گرم` : '0 گرم'}</span>
                                                    </li>
                                                </ul>
                                                
                                                <div className="mt-6 bg-blue-50 border border-blue-100 text-blue-700 p-4 rounded-lg text-sm">
                                                    <p>پس از انتقال، طلای شما بلافاصله در کیف پول سون زر قابل مشاهده خواهد بود و می‌توانید از تمامی خدمات ما بهره‌مند شوید.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                    
                    {/* Features comparison */}
                    <div className="mb-16">
                        <h2 className="text-2xl font-bold mb-10 text-center">مقایسه خدمات</h2>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse">
                                <thead>
                                    <tr className="bg-slate-50">
                                        <th className="p-4 text-right border-b border-slate-200">ویژگی</th>
                                        <th className="p-4 text-center border-b border-slate-200">اکسپر</th>
                                        <th className="p-4 text-center border-b border-slate-200 bg-[#b47d27]/5">سون زر</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="p-4 border-b border-slate-100">خرید و فروش طلا</td>
                                        <td className="p-4 text-center border-b border-slate-100">
                                            <FaCheck className="mx-auto text-green-500" />
                                        </td>
                                        <td className="p-4 text-center border-b border-slate-100 bg-[#b47d27]/5">
                                            <FaCheck className="mx-auto text-green-500" />
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="p-4 border-b border-slate-100">تحویل فیزیکی طلا</td>
                                        <td className="p-4 text-center border-b border-slate-100">
                                            <FaCheck className="mx-auto text-green-500" />
                                        </td>
                                        <td className="p-4 text-center border-b border-slate-100 bg-[#b47d27]/5">
                                            <FaCheck className="mx-auto text-green-500" />
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="p-4 border-b border-slate-100">تبدیل به جواهرات</td>
                                        <td className="p-4 text-center border-b border-slate-100">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto text-red-500" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </td>
                                        <td className="p-4 text-center border-b border-slate-100 bg-[#b47d27]/5">
                                            <FaCheck className="mx-auto text-green-500" />
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="p-4 border-b border-slate-100">کارت هدیه طلایی</td>
                                        <td className="p-4 text-center border-b border-slate-100">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto text-red-500" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </td>
                                        <td className="p-4 text-center border-b border-slate-100 bg-[#b47d27]/5">
                                            <FaCheck className="mx-auto text-green-500" />
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="p-4 border-b border-slate-100">برنامه همکاری در فروش</td>
                                        <td className="p-4 text-center border-b border-slate-100">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto text-red-500" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </td>
                                        <td className="p-4 text-center border-b border-slate-100 bg-[#b47d27]/5">
                                            <FaCheck className="mx-auto text-green-500" />
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="p-4 border-b border-slate-100">طرح‌های سرمایه‌گذاری ویژه</td>
                                        <td className="p-4 text-center border-b border-slate-100">
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mx-auto text-red-500" viewBox="0 0 20 20" fill="currentColor">
                                                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                            </svg>
                                        </td>
                                        <td className="p-4 text-center border-b border-slate-100 bg-[#b47d27]/5">
                                            <FaCheck className="mx-auto text-green-500" />
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    {/* FAQ */}
                    <div className="mb-16">
                        <h2 className="text-2xl font-bold mb-10 text-center">سوالات متداول</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="bg-white p-6 rounded-xl shadow-md">
                                <h3 className="text-lg font-bold mb-3">آیا برای انتقال طلا از اکسپر کارمزدی دریافت می‌شود؟</h3>
                                <p className="text-slate-600">
                                    خیر، انتقال طلا از اکسپر به سون زر کاملاً رایگان است و هیچ کارمزدی دریافت نمی‌شود.
                                </p>
                            </div>
                            
                            <div className="bg-white p-6 rounded-xl shadow-md">
                                <h3 className="text-lg font-bold mb-3">چه مدت طول می‌کشد تا طلای من منتقل شود؟</h3>
                                <p className="text-slate-600">
                                    انتقال طلا به صورت آنی انجام می‌شود و بلافاصله پس از تایید، طلای شما در کیف پول سون زر قابل مشاهده خواهد بود.
                                </p>
                            </div>
                            
                            <div className="bg-white p-6 rounded-xl shadow-md">
                                <h3 className="text-lg font-bold mb-3">آیا می‌توانم طلای خود را از سون زر به اکسپر برگردانم؟</h3>
                                <p className="text-slate-600">
                                    بله، این امکان وجود دارد. شما می‌توانید در هر زمان، طلای خود را بین دو پلتفرم جابجا کنید.
                                </p>
                            </div>
                            
                            <div className="bg-white p-6 rounded-xl shadow-md">
                                <h3 className="text-lg font-bold mb-3">آیا برای استفاده از این سرویس نیاز به ثبت‌نام در هر دو پلتفرم دارم؟</h3>
                                <p className="text-slate-600">
                                    بله، شما باید در هر دو پلتفرم اکسپر و سون زر حساب کاربری داشته باشید و مراحل احراز هویت را تکمیل کرده باشید.
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    {/* CTA */}
                    <div className="text-center">
                        <h2 className="text-2xl font-bold mb-4">آماده انتقال طلای خود هستید؟</h2>
                        <p className="text-slate-500 mb-8 max-w-2xl mx-auto">
                            همین امروز طلای خود را از اکسپر به سون زر منتقل کنید و از مزایای متنوع سرمایه‌گذاری بهره‌مند شوید.
                        </p>
                        {!isConnected ? (
                            <Button 
                                onClick={handleConnect}
                                classes="py-3 px-8 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                            >
                                اتصال به حساب اکسپر
                            </Button>
                        ) : (
                            <Link href="/user/wallet">
                                <Button classes="py-3 px-8 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all">
                                    مشاهده کیف پول من
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </Layout>
    );
}
