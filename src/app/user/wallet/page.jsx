"use client";
import { useEffect, useState } from "react";
import { FaCoins, FaHistory, FaArrowUp, FaArrowDown, FaExchangeAlt, FaExclamationTriangle, FaBell, FaCheck } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import { IoWalletOutline } from "react-icons/io5";
import Link from "next/link";
import PriceValue from "@/components/common/PriceValue";
import { useGoldPrice } from "@/hooks/useGoldPrice";

export default function WalletPage() {
    const [activeTab, setActiveTab] = useState('gold');
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [fiatTransactions, setFiatTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { price: goldPrice, loading: priceLoading } = useGoldPrice({ pollMs: 15000 });

    const formatNumber = (num) => {
        try { return new Intl.NumberFormat('fa-IR').format(num); } catch { return String(num); }
    };
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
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
        // fetch dashboard data
        const run = async () => {
            if (!token || !user?.id) return;
            setLoading(true);
            try {
                const headers = { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' };
                const [res, txRes] = await Promise.all([
                    fetch(`/api/users/dashboard/${user.id}`, { headers }),
                    fetch(`/api/users/${user.id}/transactions/fiat?take=20`, { headers }),
                ]);
                const data = await res.json();
                if (!res.ok) throw new Error(data?.error || 'خطا در دریافت اطلاعات');
                setDashboard(data);
                const txData = await txRes.json().catch(() => ({}));
                if (txRes.ok && Array.isArray(txData?.items)) {
                    setFiatTransactions(txData.items);
                }
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };
        run();
    }, [token, user?.id]);

    const markNotificationsRead = async () => {
        if (!token || !user?.id || !dashboard?.unreadNotifications) return;
        try {
            const res = await fetch(`/api/users/${user.id}/notifications/read`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
            });
            if (res.ok) {
                setDashboard((prev) => prev ? {
                    ...prev,
                    unreadNotifications: 0,
                    notifications: (prev.notifications || []).map((n) => ({
                        ...n,
                        readAt: n.readAt || new Date().toISOString(),
                    })),
                } : prev);
            }
        } catch {}
    };


    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold mb-1">کیف پول</h1>
                    <p className="text-slate-500">مدیریت موجودی طلا و تومان</p>
                </div>
                <div className="flex gap-2">
                    <Link href="/user/trade" className="bg-[#b47d27] text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-[#a06c1e] transition-all">
                        <FaExchangeAlt />
                        معامله جدید
                    </Link>
                    <Link href="/user/deposit-withdraw" className="bg-white border border-slate-200 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-50 transition-all">
                        <FaArrowDown />
                        واریز وجه
                    </Link>
                </div>
            </div>

            {/* Wallet alerts */}
            {Array.isArray(dashboard?.walletAlerts) && dashboard.walletAlerts.length > 0 && (
                <div className="space-y-3">
                    {dashboard.walletAlerts.map((alert, idx) => (
                        <div
                            key={`${alert.type || 'alert'}-${idx}`}
                            className={`rounded-xl border p-4 flex items-start gap-3 ${
                                alert.severity === 'danger'
                                    ? 'bg-red-50 border-red-200 text-red-800'
                                    : 'bg-amber-50 border-amber-200 text-amber-900'
                            }`}
                        >
                            <FaExclamationTriangle className="mt-1 text-lg shrink-0" />
                            <div>
                                <div className="font-bold mb-1">{alert.title}</div>
                                <p className="text-sm leading-6">{alert.message}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* In-app notifications */}
            {Array.isArray(dashboard?.notifications) && dashboard.notifications.length > 0 && (
                <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-3 mb-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <FaBell className="text-[#b47d27]" />
                            اطلاع‌رسانی‌ها
                            {dashboard.unreadNotifications > 0 && (
                                <span className="text-xs bg-red-500 text-white rounded-full px-2 py-0.5">
                                    {formatNumber(dashboard.unreadNotifications)} جدید
                                </span>
                            )}
                        </h2>
                        {dashboard.unreadNotifications > 0 && (
                            <button
                                type="button"
                                onClick={markNotificationsRead}
                                className="text-xs text-[#b47d27] hover:underline flex items-center gap-1"
                            >
                                <FaCheck />
                                علامت‌گذاری همه به‌عنوان خوانده‌شده
                            </button>
                        )}
                    </div>
                    <div className="divide-y divide-slate-100">
                        {dashboard.notifications.slice(0, 5).map((n) => (
                            <div key={n.id} className="py-3 first:pt-0 last:pb-0">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-2">
                                        {!n.readAt && <span className="inline-block w-2 h-2 rounded-full bg-red-500 mt-2 shrink-0"></span>}
                                        <div>
                                            <div className="font-bold text-sm">{n.title}</div>
                                            <p className="text-sm text-slate-600 mt-1 leading-6">{n.message}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs text-slate-400 whitespace-nowrap">
                                        {new Date(n.createdAt).toLocaleString('fa-IR')}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            {/* Wallet tabs */}
            <div className="flex border-b">
                <button 
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'gold' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('gold')}
                >
                    کیف پول طلا
                </button>
                <button 
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'rial' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('rial')}
                >
                    کیف پول تومانی
                </button>
            </div>
            
            {/* Gold wallet */}
            {activeTab === 'gold' && (
                <div className="space-y-6">
                    <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] rounded-xl p-6 text-white">
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                            <div>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="bg-white/20 p-3 rounded-full">
                                        <BsCoin className="text-2xl text-yellow-200" />
                                    </div>
                                    <h2 className="text-xl font-bold">موجودی طلای شما</h2>
                                </div>
                                <div className="flex items-end gap-2 mb-1">
                                    <span className="text-3xl font-bold">{dashboard?.goldBalance != null ? Number(dashboard.goldBalance).toFixed(2) : '-'}</span>
                                    <span>گرم</span>
                                </div>
                                <div className="text-white/80 mb-4">{dashboard?.portfolioValue != null ? `معادل ${formatNumber(Math.round(dashboard.portfolioValue))} تومان` : ''}</div>
                                {dashboard?.profitPercentage != null && (
                                    <div className={`flex items-center gap-1 ${dashboard.profitPercentage >= 0 ? 'text-green-200' : 'text-red-200'}`}>
                                        {dashboard.profitPercentage >= 0 ? <FaArrowUp /> : <FaArrowDown />}
                                        <span>{`${dashboard.profitPercentage >= 0 ? '+' : ''}${Number(dashboard.profitPercentage).toFixed(2)}%` } نسبت به هفته گذشته</span>
                                    </div>
                                )}
                            </div>
                            <div className="md:border-r md:border-white/20 md:pr-6 flex flex-col justify-center">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="bg-white/20 p-2 rounded-lg">
                                        <FaCoins className="text-yellow-200" />
                                    </div>
                                    <div>
                                        <div className="text-sm text-white/80">قیمت فعلی طلای 18 عیار</div>
                                        <div className="font-bold">
                                            <PriceValue
                                                value={goldPrice}
                                                loading={priceLoading}
                                                unit="تومان"
                                                skeletonClassName="h-5 w-28 bg-white/30"
                                                spinnerClassName="text-white/80"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Link href="/user/trade" className="bg-white text-[#b47d27] px-4 py-2 rounded-lg text-sm font-bold hover:bg-white/90 transition-all flex-1 text-center">
                                        خرید طلا
                                    </Link>
                                    <Link href="/user/trade" className="bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-white/30 transition-all flex-1 text-center">
                                        فروش طلا
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <FaHistory className="text-slate-400" />
                                تاریخچه معاملات طلا
                            </h2>
                            <Link href="/user/reports" className="text-[#b47d27] text-sm hover:underline">
                                مشاهده همه معاملات
                            </Link>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-3 text-right font-medium text-slate-500">نوع</th>
                                        <th className="py-3 text-right font-medium text-slate-500">مقدار</th>
                                        <th className="py-3 text-right font-medium text-slate-500">تاریخ و زمان</th>
                                        <th className="py-3 text-right font-medium text-slate-500">وضعیت</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(dashboard?.recentTransactions || []).map((tx) => (
                                        <tr key={tx.id} className="border-b last:border-0">
                                            <td className="py-3">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                                    tx.type === 'BUY' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                                }`}>
                                                    {tx.type === 'BUY' ? 'خرید' : 'فروش'}
                                                </span>
                                            </td>
                                            <td className="py-3 font-medium">
                                                {Number(tx.amount).toFixed(2)} گرم
                                            </td>
                                            <td className="py-3 text-slate-500">
                                                {formatDate(tx.createdAt)}
                                            </td>
                                            <td className="py-3">
                                                <span className={`inline-block w-2 h-2 rounded-full mr-1 ${
                                                    tx.status === 'COMPLETED' ? 'bg-green-500' : tx.status === 'PENDING' ? 'bg-amber-500' : 'bg-red-500'
                                                }`}></span>
                                                {tx.status === 'COMPLETED' ? 'تکمیل شده' : tx.status === 'PENDING' ? 'در حال پردازش' : 'ناموفق'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-bold mb-4">تحویل فیزیکی</h3>
                            <p className="text-slate-600 mb-4">طلای خود را به صورت فیزیکی تحویل بگیرید</p>
                            <Link href="/user/physical-delivery" className="block bg-[#b47d27]/10 text-[#b47d27] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#b47d27]/20 transition-all text-center">
                                درخواست تحویل
                            </Link>
                        </div>
                        
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-bold mb-4">انتقال به دیگران</h3>
                            <p className="text-slate-600 mb-4">انتقال طلا به کاربران دیگر سایت</p>
                            <button className="block w-full bg-[#b47d27]/10 text-[#b47d27] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#b47d27]/20 transition-all">
                                انتقال طلا
                            </button>
                        </div>
                        
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-bold mb-4">گزارش عملکرد</h3>
                            <p className="text-slate-600 mb-4">گزارش عملکرد سرمایه‌گذاری شما</p>
                            <Link href="/user/reports" className="block bg-[#b47d27]/10 text-[#b47d27] px-4 py-2 rounded-lg text-sm font-bold hover:bg-[#b47d27]/20 transition-all text-center">
                                مشاهده گزارش
                            </Link>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Rial wallet */}
            {activeTab === 'rial' && (
                <div className="space-y-6">
                    <div className="bg-gradient-to-r from-blue-600 to-blue-400 rounded-xl p-6 text-white">
                        <div className="flex flex-col md:flex-row justify-between gap-6">
                            <div>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="bg-white/20 p-3 rounded-full">
                                        <IoWalletOutline className="text-2xl" />
                                    </div>
                                    <h2 className="text-xl font-bold">موجودی تومانی شما</h2>
                                </div>
                                <div className="text-3xl font-bold mb-4">{dashboard?.fiatBalance != null ? `${formatNumber(Math.round(dashboard.fiatBalance))} تومان` : '-'}</div>
                                <div className="flex gap-2">
                                    <Link href="/user/deposit-withdraw" className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-white/90 transition-all flex-1 text-center">
                                        واریز وجه
                                    </Link>
                                    <Link href="/user/deposit-withdraw" className="bg-white/20 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-white/30 transition-all flex-1 text-center">
                                        برداشت وجه
                                    </Link>
                                </div>
                            </div>
                            <div className="md:border-r md:border-white/20 md:pr-6 flex flex-col justify-center">
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="bg-white/20 p-2 rounded-lg">
                                        <BsCoin className="text-yellow-200" />
                                    </div>
                                    <div>
                                        <div className="text-sm text-white/80">قیمت فعلی طلای 18 عیار</div>
                                        <div className="font-bold">
                                            <PriceValue
                                                value={goldPrice}
                                                loading={priceLoading}
                                                unit="تومان"
                                                skeletonClassName="h-5 w-28 bg-white/30"
                                                spinnerClassName="text-white/80"
                                            />
                                        </div>
                                    </div>
                                </div>
                                <Link href="/user/trade" className="bg-white text-blue-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-white/90 transition-all text-center">
                                    خرید طلا
                                </Link>
                            </div>
                        </div>
                    </div>
                    
                    <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                            <h2 className="text-lg font-bold flex items-center gap-2">
                                <FaHistory className="text-slate-400" />
                                تاریخچه تراکنش‌های تومانی
                            </h2>
                            <Link href="/user/reports" className="text-blue-600 text-sm hover:underline">
                                مشاهده همه تراکنش‌ها
                            </Link>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-3 text-right font-medium text-slate-500">نوع</th>
                                        <th className="py-3 text-right font-medium text-slate-500">مبلغ</th>
                                        <th className="py-3 text-right font-medium text-slate-500">تاریخ و زمان</th>
                                        <th className="py-3 text-right font-medium text-slate-500">وضعیت</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {fiatTransactions.map((tx) => (
                                        <tr key={tx.id} className="border-b last:border-0">
                                            <td className="py-3">
                                                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                                    tx.type === 'DEPOSIT' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'
                                                }`}>
                                                    {tx.type === 'DEPOSIT' ? 'واریز' : tx.type === 'WITHDRAW' ? 'برداشت' : tx.type}
                                                </span>
                                            </td>
                                            <td className="py-3 font-medium">
                                                {formatNumber(Math.round(tx.amount))} تومان
                                            </td>
                                            <td className="py-3 text-slate-500">
                                                {formatDate(tx.createdAt)}
                                            </td>
                                            <td className="py-3">
                                                <span className={`inline-block w-2 h-2 rounded-full mr-1 ${
                                                    tx.status === 'COMPLETED' ? 'bg-green-500' : tx.status === 'PENDING' ? 'bg-amber-500' : 'bg-red-500'
                                                }`}></span>
                                                {tx.status === 'COMPLETED' ? 'تکمیل شده' : tx.status === 'PENDING' ? 'در حال پردازش' : 'ناموفق'}
                                            </td>
                                        </tr>
                                    ))}
                                    {fiatTransactions.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="py-6 text-center text-slate-400">
                                                {loading ? 'در حال بارگذاری...' : 'تراکنش تومانی ثبت نشده است'}
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-bold mb-4">کارت‌های بانکی</h3>
                            <p className="text-slate-600 mb-4">مدیریت کارت‌های بانکی برای واریز و برداشت</p>
                            <Link href="/user/bank-cards" className="block bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-100 transition-all text-center">
                                مدیریت کارت‌ها
                            </Link>
                        </div>
                        
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h3 className="text-lg font-bold mb-4">گزارش مالی</h3>
                            <p className="text-slate-600 mb-4">گزارش کامل تراکنش‌های مالی شما</p>
                            <Link href="/user/reports" className="block bg-blue-50 text-blue-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-100 transition-all text-center">
                                مشاهده گزارش
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
