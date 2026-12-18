"use client";
import { useEffect, useState, useRef } from "react";
import { FaArrowUp, FaArrowDown, FaSyncAlt, FaChartLine, FaCoins, FaDollarSign } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import Layout from "@/layouts/Nav";
import GoldPriceChart from "@/components/custom/charts/GoldPriceChart";
import API_CONFIG from "@/config/api";

export default function GoldPricePage() {
    const [allPrices, setAllPrices] = useState(null);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState("");
    const intervalRef = useRef(null);
    const isMountedRef = useRef(true);

    const findItemBySymbol = (data, symbol) => {
        if (!data) return null;
        for (const section of ['gold', 'currency', 'cryptocurrency']) {
            if (data[section]) {
                const found = data[section].find(item => item.symbol === symbol);
                if (found) return found;
            }
        }
        return null;
    };

    const fetchPrices = async () => {
        try {
            const baseUrl = API_CONFIG.baseUrl || 'http://localhost:3000';
            const res = await fetch(`${baseUrl}/gold-price/all`, { cache: 'no-store' });
            if (!res.ok) return;
            const result = await res.json();
            if (result.success && result.data && isMountedRef.current) {
                const rawData = result.data.raw || result.data;
                setAllPrices(rawData);
                setLastUpdated(new Date().toLocaleTimeString('fa-IR'));
            }
        } catch (e) {
            console.error('Error fetching prices:', e);
        } finally {
            if (isMountedRef.current) setLoading(false);
        }
    };

    useEffect(() => {
        isMountedRef.current = true;
        fetchPrices();
        intervalRef.current = setInterval(fetchPrices, 60000);
        return () => {
            isMountedRef.current = false;
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, []);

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
        { label: 'اونس جهانی', symbol: 'XAUUSD', icon: <FaDollarSign className="text-yellow-600" />, unit: 'دلار' },
        { label: 'دلار', symbol: 'USD', icon: <FaDollarSign className="text-green-600" />, unit: 'تومان' },
        { label: 'تتر', symbol: 'USDT_IRT', icon: <FaDollarSign className="text-green-500" />, unit: 'تومان' },
        { label: 'یورو', symbol: 'EUR', icon: <FaDollarSign className="text-blue-600" />, unit: 'تومان' },
        { label: 'سکه امامی', symbol: 'IR_COIN_EMAMI', icon: <BsCoin className="text-amber-600" />, unit: 'تومان' },
        { label: 'سکه بهار آزادی', symbol: 'IR_COIN_BAHAR', icon: <BsCoin className="text-amber-500" />, unit: 'تومان' },
        { label: 'نیم سکه', symbol: 'IR_COIN_HALF', icon: <BsCoin className="text-amber-400" />, unit: 'تومان' },
        { label: 'ربع سکه', symbol: 'IR_COIN_QUARTER', icon: <BsCoin className="text-amber-300" />, unit: 'تومان' },
    ];

    const findPrice = (symbol) => {
        if (!allPrices) return null;
        return findItemBySymbol(allPrices, symbol);
    };

    const getChangeClass = (change) => {
        if (!change) return 'text-slate-500';
        return change > 0 ? 'text-green-600' : 'text-red-600';
    };

    return (
        <Layout>
            <div className="py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold mb-4">قیمت لحظه‌ای طلا و ارز</h1>
                        <p className="text-slate-500 max-w-2xl mx-auto">
                            قیمت‌های به‌روز طلا، سکه، ارز و رمزارزها در بازار ایران و جهان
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
                                </div>
                            );
                        })}
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-8">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                            <FaChartLine className="text-[#b47d27]" />
                            نمودار قیمت طلا
                        </h2>
                        <GoldPriceChart />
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
