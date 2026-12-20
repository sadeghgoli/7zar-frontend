"use client";
import { useEffect, useState } from "react";
import { FaTimesCircle, FaExclamationTriangle, FaHome, FaRedo, FaWallet } from "react-icons/fa";
import Layout from "@/layouts/Nav";
import Link from "next/link";
import { Button } from "@/components/elements/button/Button";

export default function PaymentFailurePage() {
    const [details, setDetails] = useState({
        trackId: '',
        orderId: '',
        amount: '',
        status: '',
        errorMessage: 'پرداخت ناموفق بود یا توسط کاربر لغو شد',
        purpose: '',
        goldAmount: '',
    });

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        setDetails({
            trackId: params.get('trackId') || '',
            orderId: params.get('orderId') || '',
            amount: params.get('amount') || '',
            status: params.get('status') || '',
            errorMessage: params.get('error') || 'پرداخت ناموفق بود یا توسط کاربر لغو شد',
            purpose: params.get('purpose') || '',
            goldAmount: params.get('goldAmount') || '',
        });
    }, []);

    const isGoldPurchase = details.purpose === 'GOLD_PURCHASE';

    const formatNumber = (value) => {
        const num = Number(value);
        if (!Number.isFinite(num)) return value || '-';
        try { return new Intl.NumberFormat('fa-IR').format(num); } catch { return String(num); }
    };

    return (
        <Layout>
            <div className="py-10 px-4">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                        {/* Failure header */}
                        <div className="bg-gradient-to-r from-red-500 to-red-600 p-8 text-white text-center">
                            <div className="w-20 h-20 bg-white rounded-full mx-auto flex items-center justify-center mb-4">
                                <FaTimesCircle className="text-red-500 text-5xl" />
                            </div>
                            <h1 className="text-2xl font-bold mb-2">پرداخت ناموفق</h1>
                            <p className="text-red-100">
                                {isGoldPurchase
                                    ? 'متاسفانه پرداخت خرید طلای شما انجام نشد و مبلغی به کیف پول شما اضافه نشد'
                                    : 'متاسفانه پرداخت شما با موفقیت انجام نشد'}
                            </p>
                        </div>

                        {/* Payment details */}
                        <div className="p-8">
                            <div className="bg-red-50 border border-red-100 rounded-lg p-4 mb-6 flex items-center">
                                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 ml-4">
                                    <FaExclamationTriangle />
                                </div>
                                <div>
                                    <p className="text-red-800 font-bold">علت ناموفق بودن پرداخت</p>
                                    <p className="text-red-700 text-sm">{details.errorMessage}</p>
                                </div>
                            </div>

                            <h2 className="text-xl font-bold mb-4 text-slate-800">اطلاعات پرداخت</h2>

                            <div className="space-y-4">
                                {details.goldAmount && (
                                    <div className="flex justify-between pb-2 border-b border-slate-100">
                                        <span className="text-slate-500">مقدار طلای سفارش</span>
                                        <span className="font-bold text-slate-800">{formatNumber(details.goldAmount)} گرم</span>
                                    </div>
                                )}

                                {details.amount && (
                                    <div className="flex justify-between pb-2 border-b border-slate-100">
                                        <span className="text-slate-500">مبلغ پرداخت</span>
                                        <span className="font-bold text-slate-800">{formatNumber(details.amount)} تومان</span>
                                    </div>
                                )}

                                {details.orderId && (
                                    <div className="flex justify-between pb-2 border-b border-slate-100">
                                        <span className="text-slate-500">کد سفارش</span>
                                        <span className="font-bold text-slate-800 break-all">{details.orderId}</span>
                                    </div>
                                )}

                                {details.trackId && (
                                    <div className="flex justify-between pb-2 border-b border-slate-100">
                                        <span className="text-slate-500">شناسه پیگیری درگاه</span>
                                        <span className="font-bold text-slate-800 break-all">{details.trackId}</span>
                                    </div>
                                )}

                                {details.status && (
                                    <div className="flex justify-between pb-2 border-b border-slate-100">
                                        <span className="text-slate-500">کد وضعیت درگاه</span>
                                        <span className="font-bold text-slate-800">{details.status}</span>
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                                <Link href={isGoldPurchase ? '/user/trade' : '/user/deposit-withdraw'} className="flex-1">
                                    <Button classes="w-full py-3 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all flex items-center justify-center gap-2">
                                        <FaRedo />
                                        {isGoldPurchase ? 'تلاش مجدد برای خرید طلا' : 'تلاش مجدد برای پرداخت'}
                                    </Button>
                                </Link>
                                <Link href="/user/wallet" className="flex-1">
                                    <Button classes="w-full py-3 font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                                        <FaWallet />
                                        بازگشت به کیف پول
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm p-6 mt-6">
                        <h3 className="font-bold text-lg mb-4">در صورت کسر مبلغ از حساب شما</h3>
                        <div className="space-y-3">
                            <p className="text-slate-600 text-sm">
                                اگر مبلغی از حساب شما کسر شده باشد ولی پرداخت ناموفق نمایش داده شود، معمولاً مبلغ طی ۷۲ ساعت آینده به‌صورت خودکار به حساب شما بازمی‌گردد. در صورت عدم بازگشت، با پشتیبانی تماس بگیرید و شناسه پیگیری را اعلام کنید.
                            </p>
                        </div>
                    </div>

                    <div className="text-center mt-6">
                        <Link href="/" className="text-sm text-slate-500 hover:text-[#b47d27]">
                            <FaHome className="inline ml-1" />
                            بازگشت به صفحه اصلی
                        </Link>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
