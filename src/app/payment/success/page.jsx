"use client";
import { useEffect, useState } from "react";
import { FaCheckCircle, FaFileInvoice, FaHome, FaWallet } from "react-icons/fa";
import Layout from "@/layouts/Nav";
import Link from "next/link";
import { Button } from "@/components/elements/button/Button";

export default function PaymentSuccessPage() {
    const [details, setDetails] = useState({
        trackId: '',
        orderId: '',
        amount: '',
        refNumber: '',
        cardNumber: '',
        paidAt: '',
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
            refNumber: params.get('refNumber') || '',
            cardNumber: params.get('cardNumber') || '',
            paidAt: params.get('paidAt') || '',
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

    const paidDate = details.paidAt ? new Date(details.paidAt) : new Date();
    const safeDate = Number.isNaN(paidDate.getTime()) ? new Date() : paidDate;
    let dateText = '';
    let timeText = '';
    try {
        dateText = new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(safeDate);
        timeText = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(safeDate);
    } catch {
        dateText = safeDate.toLocaleDateString();
        timeText = safeDate.toLocaleTimeString();
    }

    const trackingCode = details.refNumber || details.trackId || '-';

    return (
        <Layout>
            <div className="py-10 px-4">
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                        {/* Success header */}
                        <div className="bg-gradient-to-r from-green-500 to-green-600 p-8 text-white text-center">
                            <div className="w-20 h-20 bg-white rounded-full mx-auto flex items-center justify-center mb-4">
                                <FaCheckCircle className="text-green-500 text-5xl" />
                            </div>
                            <h1 className="text-2xl font-bold mb-2">
                                {isGoldPurchase ? 'خرید طلا با موفقیت انجام شد' : 'پرداخت با موفقیت انجام شد'}
                            </h1>
                            <p className="text-green-100">
                                {isGoldPurchase
                                    ? 'مبلغ پرداختی تایید و طلای خریداری‌شده به کیف پول طلایی شما اضافه شد.'
                                    : 'مبلغ پرداختی به کیف پول تومانی شما اضافه شد.'}
                            </p>
                        </div>

                        {/* Payment details */}
                        <div className="p-8">
                            <div className="bg-green-50 border border-green-100 rounded-lg p-4 mb-6 flex items-center">
                                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 ml-4">
                                    <FaFileInvoice />
                                </div>
                                <div>
                                    <p className="text-green-800 font-bold">پرداخت تایید شد</p>
                                    <p className="text-green-700 text-sm">
                                        {isGoldPurchase
                                            ? 'تراکنش شما از طریق درگاه زیبال تایید و مقدار طلای خریداری‌شده به کیف پول طلایی شما افزوده شد.'
                                            : 'تراکنش شما از طریق درگاه زیبال با موفقیت تایید و به حساب کاربری شما افزوده شد.'}
                                    </p>
                                </div>
                            </div>

                            <h2 className="text-xl font-bold mb-4 text-slate-800">اطلاعات پرداخت</h2>

                            <div className="space-y-4">
                                <div className="flex justify-between pb-2 border-b border-slate-100">
                                    <span className="text-slate-500">کد پیگیری تراکنش</span>
                                    <span className="font-bold text-slate-800">{trackingCode}</span>
                                </div>

                                <div className="flex justify-between pb-2 border-b border-slate-100">
                                    <span className="text-slate-500">مبلغ پرداخت شده</span>
                                    <span className="font-bold text-slate-800">{details.amount ? `${formatNumber(details.amount)} تومان` : '-'}</span>
                                </div>

                                <div className="flex justify-between pb-2 border-b border-slate-100">
                                    <span className="text-slate-500">تاریخ و ساعت</span>
                                    <span className="font-bold text-slate-800">{dateText} - {timeText}</span>
                                </div>

                                {details.goldAmount && (
                                    <div className="flex justify-between pb-2 border-b border-slate-100">
                                        <span className="text-slate-500">مقدار طلای خریداری‌شده</span>
                                        <span className="font-bold text-slate-800">{formatNumber(details.goldAmount)} گرم</span>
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

                                {details.cardNumber && (
                                    <div className="flex justify-between pb-2 border-b border-slate-100">
                                        <span className="text-slate-500">شماره کارت پرداخت‌کننده</span>
                                        <span className="font-bold text-slate-800">{details.cardNumber}</span>
                                    </div>
                                )}
                            </div>

                            <div className="bg-[#b47d27]/5 p-4 rounded-lg mt-6">
                                <p className="text-[#b47d27] font-bold mb-2">وضعیت کیف پول</p>
                                <p className="text-slate-700 text-sm">
                                    {isGoldPurchase
                                        ? 'طلای خریداری‌شده در کیف پول طلایی شما ثبت شده و معامله خرید در تاریخچه تراکنش‌ها قرار گرفت.'
                                        : 'مبلغ واریزی در تراکنش‌های کیف پول تومانی شما ثبت شده است.'}
                                </p>
                            </div>

                            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                                <Link href={isGoldPurchase ? '/user/trade' : '/user/wallet'} className="flex-1">
                                    <Button classes="w-full py-3 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all flex items-center justify-center gap-2">
                                        <FaWallet />
                                        {isGoldPurchase ? 'بازگشت به خرید و فروش طلا' : 'مشاهده کیف پول'}
                                    </Button>
                                </Link>
                                <Link href={isGoldPurchase ? '/user/wallet' : '/user/deposit-withdraw'} className="flex-1">
                                    <Button classes="w-full py-3 font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
                                        <FaHome />
                                        {isGoldPurchase ? 'مشاهده کیف پول' : 'بازگشت به واریز'}
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="text-center mt-6">
                        <p className="text-sm text-slate-500">
                            در صورت نیاز به پیگیری، کد پیگیری تراکنش را نزد خود نگه دارید.
                        </p>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
