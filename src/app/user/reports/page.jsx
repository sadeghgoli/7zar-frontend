"use client";
import { useEffect, useMemo, useState } from "react";
import { FaSearch, FaFileExport, FaFilter } from "react-icons/fa";
import Input from "@/components/elements/form/input/input";
import { Button } from "@/components/elements/button/Button";
import API_CONFIG from "@/config/api";

export default function ReportsPage() {
    const [activeTab, setActiveTab] = useState('all');
    const [dateRange, setDateRange] = useState('all');
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [goldTx, setGoldTx] = useState({ total: 0, items: [] });
    const [fiatTx, setFiatTx] = useState({ total: 0, items: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const formatNumber = (num) => {
        try { return new Intl.NumberFormat('fa-IR').format(num); } catch { return String(num); }
    };
    const formatDateTime = (dateString) => {
        const d = new Date(dateString);
        const date = new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
        const time = new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(d);
        return { date, time };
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
                const [goldRes, fiatRes] = await Promise.all([
                    fetch(`/api/users/${user.id}/transactions/gold`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`/api/users/${user.id}/transactions/fiat`, { headers: { 'Authorization': `Bearer ${token}` } }),
                ]);
                const [goldData, fiatData] = await Promise.all([goldRes.json(), fiatRes.json()]);
                if (!goldRes.ok) throw new Error(goldData?.error || 'خطا در دریافت معاملات طلا');
                if (!fiatRes.ok) throw new Error(fiatData?.error || 'خطا در دریافت تراکنش‌های تومانی');
                setGoldTx(goldData);
                setFiatTx(fiatData);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };
        run();
    }, [token, user?.id]);
    
    // Merge and filter
    const merged = useMemo(() => {
        const gold = (goldTx.items || []).map((tx) => ({
            id: tx.id,
            type: tx.type === 'BUY' ? 'buy' : tx.type === 'SELL' ? 'sell' : 'other',
            amount: Number(tx.amount).toFixed(3),
            unit: 'گرم',
            price: `${formatNumber(Math.round(Number(tx.goldPrice)))}`,
            createdAt: tx.createdAt,
            status: tx.status === 'COMPLETED' ? 'completed' : tx.status === 'PENDING' ? 'processing' : 'failed',
            txId: tx.referenceId || tx.id,
        }));
        const fiat = (fiatTx.items || []).map((tx) => ({
            id: tx.id,
            type: tx.type === 'DEPOSIT' ? 'deposit' : tx.type === 'WITHDRAW' ? 'withdraw' : 'other',
            amount: formatNumber(Math.round(Number(tx.amount))),
            unit: 'تومان',
            price: '-',
            createdAt: tx.createdAt,
            status: tx.status === 'COMPLETED' ? 'completed' : tx.status === 'PENDING' ? 'processing' : 'failed',
            txId: tx.referenceId || tx.id,
        }));
        return [...gold, ...fiat].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }, [goldTx, fiatTx]);

    const filteredTransactions = useMemo(() => {
        return merged.filter((tx) => (activeTab === 'all' ? true : tx.type === activeTab));
    }, [merged, activeTab]);
    
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold mb-1">گزارش معاملات</h1>
                    <p className="text-slate-500">تاریخچه کامل معاملات و تراکنش‌های شما</p>
                </div>
                <div className="flex gap-2">
                    <Button 
                        classes="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2"
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                    >
                        <FaFilter />
                        فیلتر
                    </Button>
                    <Button classes="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2">
                        <FaFileExport />
                        خروجی اکسل
                    </Button>
                </div>
            </div>
            
            {/* Filters */}
            {isFilterOpen && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                جستجو
                            </label>
                            <div className="relative">
                                <Input 
                                    size="md"
                                    placeholder="جستجو بر اساس شناسه تراکنش..."
                                />
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                    <FaSearch />
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                از تاریخ
                            </label>
                            <Input 
                                size="md"
                                placeholder="1402/01/01"
                            />
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                تا تاریخ
                            </label>
                            <Input 
                                size="md"
                                placeholder="1402/06/31"
                            />
                        </div>
                    </div>
                    
                    <div className="flex justify-end mt-4">
                        <Button classes="px-4 py-2 bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all">
                            اعمال فیلتر
                        </Button>
                    </div>
                </div>
            )}
            
            {/* Transaction type tabs */}
            <div className="flex flex-wrap gap-2">
                <button 
                    className={`px-4 py-2 rounded-lg text-sm ${activeTab === 'all' ? 'bg-[#b47d27] text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setActiveTab('all')}
                >
                    همه معاملات
                </button>
                <button 
                    className={`px-4 py-2 rounded-lg text-sm ${activeTab === 'buy' ? 'bg-green-500 text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setActiveTab('buy')}
                >
                    خرید طلا
                </button>
                <button 
                    className={`px-4 py-2 rounded-lg text-sm ${activeTab === 'sell' ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setActiveTab('sell')}
                >
                    فروش طلا
                </button>
                <button 
                    className={`px-4 py-2 rounded-lg text-sm ${activeTab === 'deposit' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setActiveTab('deposit')}
                >
                    واریز وجه
                </button>
                <button 
                    className={`px-4 py-2 rounded-lg text-sm ${activeTab === 'withdraw' ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setActiveTab('withdraw')}
                >
                    برداشت وجه
                </button>
            </div>
            
            {/* Date range filter */}
            <div className="flex gap-2">
                <button 
                    className={`px-3 py-1 rounded-md text-xs ${dateRange === 'all' ? 'bg-[#b47d27] text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setDateRange('all')}
                >
                    همه زمان‌ها
                </button>
                <button 
                    className={`px-3 py-1 rounded-md text-xs ${dateRange === 'week' ? 'bg-[#b47d27] text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setDateRange('week')}
                >
                    هفته اخیر
                </button>
                <button 
                    className={`px-3 py-1 rounded-md text-xs ${dateRange === 'month' ? 'bg-[#b47d27] text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setDateRange('month')}
                >
                    ماه اخیر
                </button>
                <button 
                    className={`px-3 py-1 rounded-md text-xs ${dateRange === '3months' ? 'bg-[#b47d27] text-white' : 'bg-slate-100 text-slate-700'}`}
                    onClick={() => setDateRange('3months')}
                >
                    3 ماه اخیر
                </button>
            </div>
            
            {/* Transactions table */}
            <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="py-3 px-4 text-right font-medium text-slate-500">شناسه</th>
                                <th className="py-3 px-4 text-right font-medium text-slate-500">نوع</th>
                                <th className="py-3 px-4 text-right font-medium text-slate-500">مقدار</th>
                                <th className="py-3 px-4 text-right font-medium text-slate-500">قیمت</th>
                                <th className="py-3 px-4 text-right font-medium text-slate-500">تاریخ و زمان</th>
                                <th className="py-3 px-4 text-right font-medium text-slate-500">وضعیت</th>
                                <th className="py-3 px-4 text-right font-medium text-slate-500">جزئیات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTransactions.map((tx) => {
                                const dt = formatDateTime(tx.createdAt);
                                return (
                                <tr key={tx.id} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-3 px-4 text-slate-500">{tx.txId}</td>
                                    <td className="py-3 px-4">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                            tx.type === 'buy' ? 'bg-green-50 text-green-600' :
                                            tx.type === 'sell' ? 'bg-red-50 text-red-600' :
                                            tx.type === 'deposit' ? 'bg-blue-50 text-blue-600' :
                                            'bg-orange-50 text-orange-600'
                                        }`}>
                                            {tx.type === 'buy' && 'خرید'}
                                            {tx.type === 'sell' && 'فروش'}
                                            {tx.type === 'deposit' && 'واریز'}
                                            {tx.type === 'withdraw' && 'برداشت'}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 font-medium">
                                        {tx.amount} {tx.unit}
                                    </td>
                                    <td className="py-3 px-4">
                                        {tx.price !== '-' ? `${tx.price} تومان` : '-'}
                                    </td>
                                    <td className="py-3 px-4 text-slate-500">
                                        {dt.date} - {dt.time}
                                    </td>
                                    <td className="py-3 px-4">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                            tx.status === 'completed' ? 'bg-green-50 text-green-600' : tx.status === 'processing' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                                        }`}>
                                            {tx.status === 'completed' ? 'تکمیل شده' : 'در حال پردازش'}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4">
                                        <button className="text-[#b47d27] hover:underline">
                                            مشاهده
                                        </button>
                                    </td>
                                </tr>
                            );})}
                        </tbody>
                    </table>
                </div>
                
                {/* Pagination */}
                <div className="flex items-center justify-between p-4 border-t border-slate-100">
                    <div className="text-sm text-slate-500">
                        نمایش 1 تا 8 از 24 مورد
                    </div>
                    <div className="flex gap-2">
                        <button className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">
                            &lt;
                        </button>
                        <button className="w-8 h-8 flex items-center justify-center rounded border border-[#b47d27] bg-[#b47d27] text-white">
                            1
                        </button>
                        <button className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">
                            2
                        </button>
                        <button className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">
                            3
                        </button>
                        <button className="w-8 h-8 flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50">
                            &gt;
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
