"use client";
import { useEffect, useState } from "react";
import { FaWallet, FaCoins, FaCreditCard, FaArrowRight, FaInfoCircle } from "react-icons/fa";
import { Button } from "@/components/elements/button/Button";
import Input from "@/components/elements/form/input/input";
import API_CONFIG from "@/config/api";

export default function SettlementPage() {
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [goldPrice, setGoldPrice] = useState(null);
    const [bankCards, setBankCards] = useState([]);
    const [selectedCard, setSelectedCard] = useState('');
    const [settlementType, setSettlementType] = useState(''); // 'gold' or 'fiat'
    const [amount, setAmount] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [settlementHistory, setSettlementHistory] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const MIN_FIAT_WITHDRAW = 1000000; // 1,000,000 تومان

    // Auth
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

    // Fetch dashboard data
    useEffect(() => {
        if (!user?.id || !token) return;
        const fetchDashboard = async () => {
            try {
                const res = await fetch(`/api/users/dashboard/${user.id}`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                const data = await res.json();
                if (res.ok) setDashboard(data);
            } catch (err) {
                console.error(err);
            }
        };
        fetchDashboard();
    }, [user?.id, token]);

    // Fetch gold price
    useEffect(() => {
        const fetchPrice = async () => {
            try {
                // First try the API endpoint
                const res = await fetch('/api/gold-price/current', { cache: 'no-store' });
                if (!res.ok) {
                    console.error('Failed to fetch gold price:', res.status);
                    // Set fallback price immediately
                    setGoldPrice(28150000);
                    return;
                }
                const data = await res.json();
                console.log('Gold price API response:', data);
                
                const price = Number(data.buyPrice || data.price || data);
                console.log('Parsed price:', price);
                
                if (!isNaN(price) && price > 0) {
                    setGoldPrice(price);
                    console.log('Gold price set to:', price);
                } else {
                    console.error('Invalid gold price from API:', data);
                    // Set fallback price
                    setGoldPrice(28150000);
                    console.log('Using fallback price: 28150000');
                }
            } catch (err) {
                console.error('Error fetching gold price:', err);
                // Set fallback price on error
                setGoldPrice(28150000);
                console.log('Using fallback price due to error: 28150000');
            }
        };
        fetchPrice();
    }, []);

    // Fetch bank cards
    useEffect(() => {
        if (!user?.id || !token) return;
        const fetchCards = async () => {
            try {
                const res = await fetch(`/api/users/${user.id}/bank-cards`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                const data = await res.json();
                if (res.ok) {
                    setBankCards(data || []);
                    if (data && data.length > 0) {
                        setSelectedCard(data[0].id);
                    }
                }
            } catch (err) {
                console.error(err);
            }
        };
        fetchCards();
    }, [user?.id, token]);

    // Fetch settlement history
    useEffect(() => {
        if (!user?.id || !token) return;
        const fetchSettlementHistory = async () => {
            setLoadingHistory(true);
            try {
                const res = await fetch(`/api/users/${user.id}/settlement-history`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                const data = await res.json();
                if (res.ok) {
                    setSettlementHistory(data || []);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoadingHistory(false);
            }
        };
        fetchSettlementHistory();
    }, [user?.id, token]);

    const handleSettlement = async (e) => {
        e.preventDefault();
        if (!user?.id || !token || !selectedCard || !settlementType || !amount) return;
        
        setIsProcessing(true);
        setError('');
        
        try {
            // client-side validations
            if (settlementType === 'fiat') {
                const amt = Number(amount);
                if (!Number.isFinite(amt) || amt < MIN_FIAT_WITHDRAW) {
                    throw new Error(`حداقل مبلغ تسویه ${MIN_FIAT_WITHDRAW.toLocaleString('fa-IR')} تومان است`);
                }
                if (dashboard?.fiatBalance != null && amt > Number(dashboard.fiatBalance)) {
                    throw new Error('مبلغ وارد شده از موجودی تومان شما بیشتر است');
                }
            } else if (settlementType === 'gold') {
                const amt = Number(amount);
                if (!Number.isFinite(amt) || amt <= 0) {
                    throw new Error('مقدار طلا نامعتبر است');
                }
                if (dashboard?.goldBalance != null && amt > Number(dashboard.goldBalance)) {
                    throw new Error('مقدار وارد شده از موجودی طلای شما بیشتر است');
                }
                if (!goldPrice || goldPrice <= 0) {
                    throw new Error('قیمت طلا در دسترس نیست. لطفاً صفحه را رفرش کنید');
                }
            }
            const res = await fetch(`/api/users/${user.id}/settlement`, {
                method: 'POST',
                headers: { 
                    'Authorization': `Bearer ${token}`, 
                    'Content-Type': 'application/json' 
                },
                body: JSON.stringify({
                    type: settlementType,
                    amount: parseFloat(amount),
                    bankCardId: selectedCard,
                    goldPrice: settlementType === 'gold' ? goldPrice : null
                }),
            });
            
            const data = await res.json();
            if (!res.ok) throw new Error(data?.error || data?.message || 'خطا در تسویه حساب');
            
            alert('درخواست تسویه حساب با موفقیت ثبت شد');
            setAmount('');
            setSettlementType('');
            setSelectedCard(bankCards.length > 0 ? bankCards[0].id : '');
            
            // Refresh settlement history
            const historyRes = await fetch(`/api/users/${user.id}/settlement-history`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            const historyData = await historyRes.json();
            if (historyRes.ok) {
                setSettlementHistory(historyData || []);
            }
            
        } catch (err) {
            console.error(err);
            setError(err.message);
        } finally {
            setIsProcessing(false);
        }
    };

    const formatNumber = (num) => {
        if (num == null) return '0';
        return Number(num).toLocaleString('fa-IR');
    };

    const calculateGoldValue = () => {
        if (settlementType === 'gold' && amount && goldPrice && goldPrice > 0) {
            const parsedAmount = parseFloat(amount);
            if (!isNaN(parsedAmount) && parsedAmount > 0) {
                const result = parsedAmount * goldPrice;
                if (!isNaN(result) && result > 0) {
                    return result.toLocaleString('fa-IR');
                }
            }
        }
        return null; // Return null instead of '0' to hide the display
    };

    const fillMax = () => {
        if (settlementType === 'fiat' && dashboard?.fiatBalance != null) {
            setAmount(String(Math.floor(Number(dashboard.fiatBalance))));
        } else if (settlementType === 'gold' && dashboard?.goldBalance != null) {
            // keep 4 decimals for gold grams
            setAmount(String(Number(dashboard.goldBalance).toFixed(4)));
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-1">تسویه حساب</h1>
                <p className="text-slate-500">برداشت موجودی طلا یا تومان به کارت بانکی</p>
            </div>

            {/* Info box */}
            <div className="bg-blue-50 text-blue-700 p-4 rounded-lg flex items-start gap-2 text-sm">
                <FaInfoCircle className="mt-1" />
                <div>
                    <p className="font-bold mb-1">نکات مهم:</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li>برای تسویه طلا، قیمت روز طلا در زمان درخواست ثبت می‌شود.</li>
                        <li>درخواست‌های تسویه حساب طی 24 ساعت پردازش می‌شوند.</li>
                        <li>حداقل مبلغ تسویه: 1,000,000 تومان</li>
                    </ul>
                </div>
            </div>

            {/* Wallet balances */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-[#b47d27]/10 p-3 rounded-lg">
                            <FaCoins className="text-[#b47d27] text-2xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold">موجودی طلا</h3>
                            <p className="text-slate-500 text-sm">موجودی طلای شما</p>
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-[#b47d27] mb-2">
                        {dashboard?.goldBalance ? Number(dashboard.goldBalance).toFixed(4) : '0'} گرم
                    </div>
                    <div className="text-sm text-slate-500">
                        معادل {formatNumber(dashboard?.portfolioValue)} تومان
                    </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="bg-emerald-50 p-3 rounded-lg">
                            <FaWallet className="text-emerald-600 text-2xl" />
                        </div>
                        <div>
                            <h3 className="text-lg font-bold">موجودی تومان</h3>
                            <p className="text-slate-500 text-sm">موجودی تومانی شما</p>
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-emerald-600 mb-2">
                        {formatNumber(dashboard?.fiatBalance)} تومان
                    </div>
                </div>
            </div>

            {/* Settlement form */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <FaArrowRight className="text-slate-400" />
                    درخواست تسویه حساب
                </h2>

                <form onSubmit={handleSettlement} className="space-y-6">
                    {/* Settlement type selection */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-3">
                            نوع تسویه حساب
                        </label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <button
                                type="button"
                                className={`p-4 border-2 rounded-lg text-right transition-all ${
                                    settlementType === 'gold' 
                                        ? 'border-[#b47d27] bg-[#b47d27]/5' 
                                        : 'border-slate-200 hover:border-slate-300'
                                }`}
                                onClick={() => setSettlementType('gold')}
                            >
                                <div className="flex items-center gap-3">
                                    <FaCoins className={`text-xl ${settlementType === 'gold' ? 'text-[#b47d27]' : 'text-slate-400'}`} />
                                    <div>
                                        <div className="font-bold">تسویه طلا</div>
                                        <div className="text-sm text-slate-500">تبدیل طلا به تومان</div>
                                    </div>
                                </div>
                            </button>

                            <button
                                type="button"
                                className={`p-4 border-2 rounded-lg text-right transition-all ${
                                    settlementType === 'fiat' 
                                        ? 'border-emerald-500 bg-emerald-50' 
                                        : 'border-slate-200 hover:border-slate-300'
                                }`}
                                onClick={() => setSettlementType('fiat')}
                            >
                                <div className="flex items-center gap-3">
                                    <FaWallet className={`text-xl ${settlementType === 'fiat' ? 'text-emerald-600' : 'text-slate-400'}`} />
                                    <div>
                                        <div className="font-bold">تسویه تومان</div>
                                        <div className="text-sm text-slate-500">برداشت موجودی تومان</div>
                                    </div>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Amount input */}
                    {settlementType && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                {settlementType === 'gold' ? 'مقدار طلا (گرم)' : 'مبلغ (تومان)'}
                            </label>
                            <div className="relative">
                                <Input 
                                    size="lg"
                                    placeholder={settlementType === 'gold' ? 'مقدار طلا را وارد کنید' : 'مبلغ را وارد کنید'}
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    type="number"
                                    step={settlementType === 'gold' ? '0.0001' : '1'}
                                    min="0"
                                />
                                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                    {settlementType === 'gold' ? 'گرم' : 'تومان'}
                                </div>
                                <button
                                    type="button"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-xs px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700"
                                    onClick={fillMax}
                                >
                                    حداکثر
                                </button>
                            </div>
                            {settlementType === 'gold' && amount && calculateGoldValue() && (
                                <div className="mt-2 text-sm text-slate-600">
                                    معادل: {calculateGoldValue()} تومان
                                </div>
                            )}
                            {settlementType === 'gold' && (!goldPrice || goldPrice <= 0) && (
                                <div className="mt-2 text-sm text-red-600">
                                    ⚠️ قیمت طلا در دسترس نیست. لطفاً صفحه را رفرش کنید
                                </div>
                            )}
                            {settlementType === 'fiat' && (
                                <div className="mt-2 text-xs text-slate-500">
                                    حداقل مبلغ تسویه: {MIN_FIAT_WITHDRAW.toLocaleString('fa-IR')} تومان
                                </div>
                            )}
                        </div>
                    )}

                    {/* Bank card selection */}
                    {settlementType && bankCards.length > 0 && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                کارت بانکی مقصد
                            </label>
                            <select 
                                className="w-full border border-slate-300 rounded-lg p-3"
                                value={selectedCard}
                                onChange={(e) => setSelectedCard(e.target.value)}
                            >
                                {bankCards.map(card => (
                                    <option key={card.id} value={card.id}>
                                        {card.bankName} - {card.cardNumber} ({card.cardHolderName})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* Error message */}
                    {error && (
                        <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Submit button */}
                    {settlementType && bankCards.length > 0 && (
                        <div className="flex justify-end">
                            <Button 
                                type="submit"
                                classes="py-3 px-6 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                disabled={!amount || isProcessing}
                            >
                                {isProcessing ? 'در حال پردازش...' : 'ثبت درخواست تسویه'}
                            </Button>
                        </div>
                    )}

                    {bankCards.length === 0 && (
                        <div className="text-center py-8 text-slate-500">
                            <FaCreditCard className="text-5xl mx-auto mb-4 text-slate-300" />
                            <p>ابتدا باید کارت بانکی ثبت کنید</p>
                            <Button 
                                classes="py-2 px-4 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all mt-4"
                                onClick={() => window.location.href = '/user/bank-cards'}
                            >
                                ثبت کارت بانکی
                            </Button>
                        </div>
                    )}
                </form>
            </div>

            {/* Settlement History */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                    <FaArrowRight className="text-slate-400" />
                    تاریخچه درخواست‌های تسویه حساب
                </h2>

                {loadingHistory ? (
                    <div className="text-center py-8 text-slate-500">
                        در حال بارگذاری...
                    </div>
                ) : settlementHistory.length > 0 ? (
                    <div className="space-y-4">
                        {settlementHistory.map((settlement) => (
                            <div key={settlement.id} className="border rounded-lg p-4 hover:border-slate-300 transition-all">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-lg ${
                                            settlement.type === 'gold' 
                                                ? 'bg-[#b47d27]/10' 
                                                : 'bg-emerald-50'
                                        }`}>
                                            {settlement.type === 'gold' ? (
                                                <FaCoins className={`text-xl ${
                                                    settlement.type === 'gold' 
                                                        ? 'text-[#b47d27]' 
                                                        : 'text-emerald-600'
                                                }`} />
                                            ) : (
                                                <FaWallet className="text-xl text-emerald-600" />
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-bold">
                                                    {settlement.type === 'gold' ? 'تسویه طلا' : 'تسویه تومان'}
                                                </p>
                                                <span className={`px-2 py-1 rounded-md text-xs ${
                                                    settlement.status === 'COMPLETED' 
                                                        ? 'bg-green-50 text-green-600' 
                                                        : settlement.status === 'PENDING'
                                                        ? 'bg-amber-50 text-amber-600'
                                                        : 'bg-red-50 text-red-600'
                                                }`}>
                                                    {settlement.status === 'COMPLETED' ? 'تکمیل شده' : 
                                                     settlement.status === 'PENDING' ? 'در انتظار' : 'ناموفق'}
                                                </span>
                                            </div>
                                            <p className="text-slate-500 text-sm mt-1">
                                                {settlement.type === 'gold' 
                                                    ? `${settlement.amount} گرم طلا` 
                                                    : `${formatNumber(settlement.amount)} تومان`
                                                }
                                            </p>
                                            {settlement.type === 'gold' && settlement.goldPrice && (
                                                <p className="text-slate-500 text-xs mt-1">
                                                    قیمت: {formatNumber(settlement.goldPrice)} تومان
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    
                                    <div className="text-left md:text-right">
                                        <div className="text-sm text-slate-500">
                                            {new Date(settlement.createdAt).toLocaleDateString('fa-IR')}
                                        </div>
                                        <div className="text-xs text-slate-400 mt-1">
                                            {new Date(settlement.createdAt).toLocaleTimeString('fa-IR')}
                                        </div>
                                    </div>
                                </div>
                                
                                {settlement.description && (
                                    <div className="mt-3 pt-3 border-t border-slate-100">
                                        <p className="text-sm text-slate-600">{settlement.description}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8 text-slate-500">
                        <FaArrowRight className="text-5xl mx-auto mb-4 text-slate-300" />
                        <p>هیچ درخواست تسویه‌ای ثبت نشده است</p>
                    </div>
                )}
            </div>
        </div>
    );
}
