"use client";
import { useEffect, useState } from "react";
import { FaUsers, FaLink, FaCoins, FaChartLine, FaHistory, FaInfoCircle, FaUserPlus, FaRegCopy } from "react-icons/fa";
import { IoWalletOutline } from "react-icons/io5";
import { Button } from "@/components/elements/button/Button";
import Link from "next/link";

export default function AffiliatePage() {
    const [activeTab, setActiveTab] = useState('overview');
    const [copySuccess, setCopySuccess] = useState(false);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [summary, setSummary] = useState(null);
    const [referrals, setReferrals] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Mock affiliate data
    const affiliateData = {
        referralCode: 'GOLD1234',
        referralLink: 'https://7zar.com/ref/GOLD1234',
        totalEarnings: 15750000, // تومان
        pendingEarnings: 2500000, // تومان
        referrals: 12,
        activeReferrals: 8,
        commissionRate: 0.5, // درصد
        referralHistory: [
            { id: 1, user: 'کاربر 123456', date: '1402/06/15', status: 'active', earnings: 2500000 },
            { id: 2, user: 'کاربر 123457', date: '1402/06/10', status: 'active', earnings: 1800000 },
            { id: 3, user: 'کاربر 123458', date: '1402/05/25', status: 'active', earnings: 3200000 },
            { id: 4, user: 'کاربر 123459', date: '1402/05/15', status: 'inactive', earnings: 1200000 },
            { id: 5, user: 'کاربر 123460', date: '1402/05/05', status: 'active', earnings: 4500000 },
        ],
        paymentHistory: [
            { id: 1, amount: 5000000, date: '1402/06/01', status: 'completed' },
            { id: 2, amount: 3500000, date: '1402/05/01', status: 'completed' },
            { id: 3, amount: 4750000, date: '1402/04/01', status: 'completed' },
        ]
    };
    
    useEffect(() => {
        const getCookie = (name) => {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop().split(';').shift();
            return null;
        };
        setToken(getCookie('userToken'));
        const uStr = localStorage.getItem('user');
        if (uStr) { try { setUser(JSON.parse(uStr)); } catch {} }
    }, []);

    useEffect(() => {
        const run = async () => {
            if (!token || !user?.id) return;
            setLoading(true);
            try {
                const [sRes, rRes, pRes] = await Promise.all([
                    fetch(`/api/users/${user.id}/affiliate/summary`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`/api/users/${user.id}/affiliate/referrals`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`/api/users/${user.id}/affiliate/payments`, { headers: { 'Authorization': `Bearer ${token}` } }),
                ]);
                const [s, r, p] = await Promise.all([sRes.json(), rRes.json(), pRes.json()]);
                if (!sRes.ok) throw new Error(s?.error || 'خطا در دریافت خلاصه کسب درآمد');
                if (!rRes.ok) throw new Error(r?.error || 'خطا در دریافت دعوت‌شدگان');
                if (!pRes.ok) throw new Error(p?.error || 'خطا در دریافت پرداخت‌ها');
                setSummary(s);
                setReferrals(r);
                setPayments(p);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };
        run();
    }, [token, user?.id]);

    // Copy referral link to clipboard
    const copyToClipboard = () => {
        const link = summary ? `${typeof window !== 'undefined' ? window.location.origin : 'https://7zar.com'}/ref/${summary.referralCode}` : '';
        if (!link) return;
        navigator.clipboard.writeText(link);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
    };
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-1">کسب درآمد</h1>
                <p className="text-slate-500">با دعوت از دوستان خود کسب درآمد کنید</p>
            </div>
            
            {/* Affiliate stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-[#b47d27]/10 p-2 rounded-lg">
                            <IoWalletOutline className="text-[#b47d27]" />
                        </div>
                        <span className="text-slate-500">کل درآمد</span>
                    </div>
                    <div className="text-2xl font-bold">{summary ? Number(summary.totalEarnings).toLocaleString('fa-IR') : '-'} تومان</div>
                </div>
                
                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-blue-50 p-2 rounded-lg">
                            <FaCoins className="text-blue-500" />
                        </div>
                        <span className="text-slate-500">درآمد در انتظار پرداخت</span>
                    </div>
                    <div className="text-2xl font-bold">{summary ? Number(summary.pendingEarnings).toLocaleString('fa-IR') : '-'} تومان</div>
                </div>
                
                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-green-50 p-2 rounded-lg">
                            <FaUsers className="text-green-500" />
                        </div>
                        <span className="text-slate-500">تعداد دعوت‌شدگان</span>
                    </div>
                    <div className="text-2xl font-bold">{summary ? summary.referrals : '-'} نفر</div>
                </div>
                
                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-purple-50 p-2 rounded-lg">
                            <FaChartLine className="text-purple-500" />
                        </div>
                        <span className="text-slate-500">نرخ کمیسیون</span>
                    </div>
                    <div className="text-2xl font-bold">{summary?.commissionRate}%</div>
                </div>
            </div>
            
            {/* Referral link */}
            <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] rounded-xl p-6 text-white">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <FaLink />
                    لینک دعوت شما
                </h2>
                <p className="mb-4">با استفاده از لینک زیر دوستان خود را دعوت کنید و از هر خرید آن‌ها کمیسیون دریافت کنید.</p>
                
                <div className="bg-white/10 p-3 rounded-lg flex items-center justify-between mb-4">
                    <div className="text-white/90 font-mono overflow-hidden overflow-ellipsis">
                        {summary ? `${typeof window !== 'undefined' ? window.location.origin : 'https://7zar.com'}/ref/${summary.referralCode}` : ''}
                    </div>
                    <button 
                        className="bg-white text-[#b47d27] px-3 py-1 rounded flex items-center gap-1 hover:bg-white/90 transition-all"
                        onClick={copyToClipboard}
                    >
                        <FaRegCopy />
                        {copySuccess ? 'کپی شد!' : 'کپی لینک'}
                    </button>
                </div>
                
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 bg-white/10 p-3 rounded-lg">
                        <p className="text-white/80 mb-1">کد دعوت</p>
                        <p className="font-bold font-mono">{summary?.referralCode}</p>
                    </div>
                    <div className="flex-1 bg-white/10 p-3 rounded-lg">
                        <p className="text-white/80 mb-1">کاربران فعال</p>
                        <p className="font-bold">{summary?.activeReferrals} از {summary?.referrals} نفر</p>
                    </div>
                    <div className="flex-1">
                        <button className="w-full h-full bg-white text-[#b47d27] rounded-lg flex items-center justify-center gap-2 font-bold hover:bg-white/90 transition-all">
                            <FaUserPlus />
                            دعوت از دوستان
                        </button>
                    </div>
                </div>
            </div>
            
            {/* Affiliate tabs */}
            <div className="flex border-b">
                <button 
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'overview' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('overview')}
                >
                    نمای کلی
                </button>
                <button 
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'referrals' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('referrals')}
                >
                    دعوت‌شدگان
                </button>
                <button 
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'payments' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('payments')}
                >
                    تاریخچه پرداخت‌ها
                </button>
            </div>
            
            {/* Overview tab */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2">
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <FaChartLine className="text-slate-400" />
                                عملکرد شما
                            </h2>
                            
                            <div className="h-64 bg-slate-50 rounded-lg flex items-center justify-center mb-6">
                                <p className="text-slate-400">نمودار عملکرد در اینجا نمایش داده می‌شود</p>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-slate-50 p-4 rounded-lg">
                                    <p className="text-slate-500 text-sm mb-1">این ماه</p>
                                    <p className="font-bold">2,500,000 تومان</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-lg">
                                    <p className="text-slate-500 text-sm mb-1">ماه گذشته</p>
                                    <p className="font-bold">5,750,000 تومان</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-lg">
                                    <p className="text-slate-500 text-sm mb-1">کل</p>
                                    <p className="font-bold">{affiliateData.totalEarnings.toLocaleString()} تومان</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div>
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <FaInfoCircle className="text-slate-400" />
                                راهنمای کسب درآمد
                            </h2>
                            
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] flex-shrink-0">
                                        1
                                    </div>
                                    <div>
                                        <p className="font-bold mb-1">دعوت از دوستان</p>
                                        <p className="text-slate-600 text-sm">لینک دعوت خود را با دوستان و آشنایان به اشتراک بگذارید.</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] flex-shrink-0">
                                        2
                                    </div>
                                    <div>
                                        <p className="font-bold mb-1">ثبت‌نام و خرید</p>
                                        <p className="text-slate-600 text-sm">دوستان شما با استفاده از لینک دعوت ثبت‌نام کرده و طلا خریداری می‌کنند.</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] flex-shrink-0">
                                        3
                                    </div>
                                    <div>
                                        <p className="font-bold mb-1">دریافت کمیسیون</p>
                                        <p className="text-slate-600 text-sm">شما {affiliateData.commissionRate}% از هر خرید دوستان خود را به عنوان کمیسیون دریافت می‌کنید.</p>
                                    </div>
                                </div>
                                
                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] flex-shrink-0">
                                        4
                                    </div>
                                    <div>
                                        <p className="font-bold mb-1">برداشت درآمد</p>
                                        <p className="text-slate-600 text-sm">درآمد خود را به صورت ماهانه به حساب بانکی خود واریز کنید.</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="mt-6">
                                <Button 
                                    classes="w-full py-3 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                >
                                    مشاهده قوانین و شرایط
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Referrals tab */}
            {activeTab === 'referrals' && (
                <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <FaUsers className="text-slate-400" />
                        لیست دعوت‌شدگان
                    </h2>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b">
                                    <th className="py-3 text-right font-medium text-slate-500">کاربر</th>
                                    <th className="py-3 text-right font-medium text-slate-500">تاریخ ثبت‌نام</th>
                                    <th className="py-3 text-right font-medium text-slate-500">وضعیت</th>
                                    <th className="py-3 text-right font-medium text-slate-500">درآمد شما</th>
                                </tr>
                            </thead>
                            <tbody>
                                {referrals.map((referral) => (
                                    <tr key={referral.id} className="border-b last:border-0">
                                        <td className="py-3">
                                            {referral.user}
                                        </td>
                                        <td className="py-3 text-slate-500">
                                            {new Date(referral.createdAt).toLocaleDateString('fa-IR')}
                                        </td>
                                        <td className="py-3">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                                referral.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-600'
                                            }`}>
                                                {referral.status === 'active' ? 'فعال' : 'غیرفعال'}
                                            </span>
                                        </td>
                                        <td className="py-3 font-medium">
                                            {Number(referral.earnings).toLocaleString('fa-IR')} تومان
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            
            {/* Payments tab */}
            {activeTab === 'payments' && (
                <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <FaHistory className="text-slate-400" />
                        تاریخچه پرداخت‌ها
                    </h2>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b">
                                    <th className="py-3 text-right font-medium text-slate-500">تاریخ</th>
                                    <th className="py-3 text-right font-medium text-slate-500">مبلغ</th>
                                    <th className="py-3 text-right font-medium text-slate-500">وضعیت</th>
                                </tr>
                            </thead>
                            <tbody>
                                {payments.map((payment) => (
                                    <tr key={payment.id} className="border-b last:border-0">
                                        <td className="py-3 text-slate-500">
                                            {new Date(payment.createdAt).toLocaleDateString('fa-IR')}
                                        </td>
                                        <td className="py-3 font-medium">
                                            {Number(payment.amount).toLocaleString('fa-IR')} تومان
                                        </td>
                                        <td className="py-3">
                                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                                payment.status === 'completed' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                                            }`}>
                                                {payment.status === 'completed' ? 'پرداخت شده' : 'در انتظار پرداخت'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    
                    <div className="mt-6 p-4 bg-slate-50 rounded-lg">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-slate-500">درآمد در انتظار پرداخت</p>
                                <p className="text-xl font-bold">{affiliateData.pendingEarnings.toLocaleString()} تومان</p>
                            </div>
                            <Button 
                                classes="py-2 px-4 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                            >
                                درخواست برداشت
                            </Button>
                        </div>
                        <p className="text-xs text-slate-500 mt-2">
                            حداقل مبلغ برای برداشت: 1,000,000 تومان | پرداخت‌ها به صورت ماهانه انجام می‌شود.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
