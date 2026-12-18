"use client";
import { useEffect, useState, useRef, useCallback } from "react";
import { FaArrowUp, FaArrowDown, FaSyncAlt, FaChartLine, FaCoins, FaDollarSign, FaArchive, FaSearch } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import Layout from "@/layouts/Nav";
import GoldChart from "@/components/gold/GoldChart";

const ARCHIVE_COLUMNS = [
    { key: 'gram18', label: 'گرم ۱۸ عیار' },
    { key: 'mazane', label: 'مظنه' },
    { key: 'ons', label: 'انس جهانی ($)' },
    { key: 'dolar', label: 'دلار' },
    { key: 'sekkeTamam', label: 'سکه تمام' },
    { key: 'nimSeke', label: 'نیم سکه' },
    { key: 'robSeke', label: 'ربع سکه' },
    { key: 'sekke1g', label: 'سکه ۱ گرمی' },
];

export default function GoldPricePage() {
    const [allPrices, setAllPrices] = useState(null);
    const [lastUpdated, setLastUpdated] = useState("");
    const [loading, setLoading] = useState(true);
    const [archiveDate, setArchiveDate] = useState("");
    const [archiveRows, setArchiveRows] = useState([]);
    const [archiveLoading, setArchiveLoading] = useState(false);
    const [archiveError, setArchiveError] = useState("");
    const intervalRef = useRef(null);
    const isMountedRef = useRef(true);

    const findItemBySymbol = (data, symbol) => {
        if (!data) return null;
        for (const section of ['gold', 'currency', 'cryptocurrency']) {
            if (Array.isArray(data[section])) {
                const found = data[section].find(item => item.symbol === symbol);
                if (found) return found;
            }
        }
        return null;
    };

    const fetchPrices = useCallback(async () => {
        try {
            const res = await fetch('/api/gold-price', { cache: 'no-store' });
            if (!res.ok) return;
            const result = await res.json();
            if (result.success && result.data && isMountedRef.current) {
                setAllPrices(result.data.items || null);
                setLastUpdated(
                    result.data.persianTime
                        ? `${result.data.persianDate || ''} ${result.data.persianTime}`.trim()
                        : new Date().toLocaleTimeString('fa-IR')
                );
            }
        } catch (e) {
            console.error('Error fetching prices:', e);
        } finally {
            if (isMountedRef.current) setLoading(false);
        }
    }, []);

    useEffect(() => {
        isMountedRef.current = true;
        fetchPrices();
        intervalRef.current = setInterval(fetchPrices, 60000);
        return () => {
            isMountedRef.current = false;
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [fetchPrices]);

    const fetchArchive = async (e) => {
        e?.preventDefault();
        setArchiveLoading(true);
        setArchiveError("");
        try {
            const date = archiveDate.trim();
            if (date && !/^\d{4}\/\d{2}\/\d{2}$/.test(date)) {
                setArchiveError('فرمت تاریخ باید YYYY/MM/DD باشد، مثلاً 1403/04/27');
                setArchiveRows([]);
                return;
            }
            const query = date ? `?date=${encodeURIComponent(date)}` : '';
            const res = await fetch(`/api/gold-price/archive${query}`, { cache: 'no-store' });
            const data = await res.json();
            if (!res.ok || !data.success) {
                setArchiveError(data.message || 'خطا در دریافت آرشیو قیمت');
                setArchiveRows([]);
                return;
            }
            setArchiveRows(Array.isArray(data.data) ? data.data : []);
            if (!data.data || data.data.length === 0) {
                setArchiveError('برای این تاریخ آرشیوی ثبت نشده است');
            }
        } catch (err) {
            setArchiveError(err.message || 'خطا در دریافت آرشیو قیمت');
            setArchiveRows([]);
        } finally {
            setArchiveLoading(false);
        }
    };

    const formatPrice = (val) => {
        if (val == null) return '-';
        const num = Number(String(val).replace(/[^0-9.-]/g, ''));
        if (!isFinite(num)) return '-';
        return num.toLocaleString('fa-IR');
    };

    const prices = [
        { label: 'طلای ۱۸ عیار', symbol: 'IR_GOLD_18K', icon: <BsCoin className="text-[#b47d27]" />, unit: 'تومان' },
        { label: 'طلای ۲۴ عیار', symbol: 'IR_GOLD_24K', icon: <BsCoin className="text-[#b47d27]" />, unit: 'تومان' },
        { label: 'مظنه آب‌شده', symbol: 'IR_GOLD_MELTED', icon: <FaCoins className="text-[#b47d27]" />, unit: 'تومان' },
        { label: 'انس جهانی', symbol: 'XAUUSD', icon: <FaDollarSign className="text-yellow-600" />, unit: 'دلار' },
        { label: 'دلار', symbol: 'USD', icon: <FaDollarSign className="text-green-600" />, unit: 'تومان' },
        { label: 'یورو', symbol: 'EUR', icon: <FaDollarSign className="text-blue-600" />, unit: 'تومان' },
        { label: 'سکه تمام', symbol: 'IR_COIN_EMAMI', icon: <BsCoin className="text-amber-600" />, unit: 'تومان' },
        { label: 'نیم سکه', symbol: 'IR_COIN_HALF', icon: <BsCoin className="text-amber-400" />, unit: 'تومان' },
        { label: 'ربع سکه', symbol: 'IR_COIN_QUARTER', icon: <BsCoin className="text-amber-300" />, unit: 'تومان' },
        { label: 'سکه یک‌گرمی', symbol: 'IR_COIN_1G', icon: <BsCoin className="text-amber-500" />, unit: 'تومان' },
    ];

    const findPrice = (symbol) => findItemBySymbol(allPrices, symbol);

    return (
        <Layout>
            <div className="py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold mb-4">قیمت لحظه‌ای طلا و ارز</h1>
                        <p className="text-slate-500 max-w-2xl mx-auto">
                            قیمت‌های به‌روز طلا، سکه و دلار در بازار ایران و جهان
                        </p>
                        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-400">
                            <FaSyncAlt className={loading ? 'animate-spin' : ''} />
                            آخرین به‌روزرسانی: {lastUpdated || 'در حال دریافت...'}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-12">
                        {prices.map((item) => {
                            const data = findPrice(item.symbol);
                            const price = data ? formatPrice(data.price) : '-';
                            const change = Number(data?.change_percent || 0);
                            return (
                                <div key={item.symbol} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-10 h-10 bg-slate-50 rounded-full flex items-center justify-center">
                                            {item.icon}
                                        </div>
                                        <div>
                                            <p className="font-medium text-slate-800">{item.label}</p>
                                            <p className="text-xs text-slate-400">{item.unit}</p>
                                        </div>
                                    </div>
                                    <p className="text-2xl font-bold text-slate-900">{price}</p>
                                    {data && change !== 0 && (
                                        <p className={`mt-2 text-xs font-medium flex items-center gap-1 ${change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                            {change > 0 ? <FaArrowUp /> : <FaArrowDown />}
                                            {change.toLocaleString('fa-IR', { maximumFractionDigits: 2 })}٪
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <FaChartLine className="text-[#b47d27]" />
                            نمودار قیمت طلا
                        </h2>
                        <div className="sz-home">
                            <GoldChart pollMs={60000} />
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
                        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                            <FaArchive className="text-[#b47d27]" />
                            آرشیو قیمت
                        </h2>
                        <p className="text-sm text-slate-500 mb-4">
                            برای مشاهده آرشیو یک روز، تاریخ شمسی را وارد کنید. در صورت خالی گذاشتن، آرشیو امروز نمایش داده می‌شود.
                        </p>
                        <form onSubmit={fetchArchive} className="flex flex-col sm:flex-row gap-3 mb-4">
                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="امروز (مثلاً 1403/04/27)"
                                value={archiveDate}
                                onChange={(e) => setArchiveDate(e.target.value)}
                                className="flex-1 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-[#b47d27]"
                            />
                            <button
                                type="submit"
                                disabled={archiveLoading}
                                className="inline-flex items-center justify-center gap-2 bg-[#b47d27] text-white px-6 py-2.5 rounded-lg text-sm font-bold hover:bg-[#9a6b22] transition-colors disabled:opacity-60"
                            >
                                {archiveLoading ? <FaSyncAlt className="animate-spin" /> : <FaSearch />}
                                {archiveLoading ? 'در حال دریافت...' : 'نمایش آرشیو'}
                            </button>
                        </form>

                        {archiveError && (
                            <p className="text-sm text-red-500 bg-red-50 rounded-lg px-4 py-2 mb-4">{archiveError}</p>
                        )}

                        {archiveRows.length > 0 && (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm text-right">
                                    <thead>
                                        <tr className="text-slate-500 border-b border-slate-100">
                                            <th className="py-2 pl-3 font-medium">تاریخ</th>
                                            <th className="py-2 pl-3 font-medium">ساعت</th>
                                            {ARCHIVE_COLUMNS.map((c) => (
                                                <th key={c.key} className="py-2 pl-3 font-medium whitespace-nowrap">{c.label}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {archiveRows.map((row, idx) => (
                                            <tr key={`${row.date}-${row.time}-${idx}`} className="border-b border-slate-50 text-slate-700">
                                                <td className="py-2 pl-3 whitespace-nowrap">{row.date}</td>
                                                <td className="py-2 pl-3 whitespace-nowrap">{row.time}</td>
                                                {ARCHIVE_COLUMNS.map((c) => (
                                                    <td key={c.key} className="py-2 pl-3 whitespace-nowrap tabular-nums">
                                                        {formatPrice(row?.prices?.[c.key])}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] rounded-xl p-8 text-white text-center">
                        <h2 className="text-2xl font-bold mb-4">شروع سرمایه‌گذاری با سون زر</h2>
                        <p className="mb-6 text-white/90">همین حالا حساب کاربری خود را ایجاد کنید و خرید و فروش طلا را آغاز کنید</p>
                        <a href="/login" className="inline-block bg-white text-[#b47d27] px-8 py-3 rounded-lg font-bold hover:bg-white/90 transition-colors">
                            ثبت‌نام کنید
                        </a>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
