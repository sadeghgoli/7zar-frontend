"use client";
import { useEffect, useState } from "react";
import { FaArrowUp, FaArrowDown, FaCreditCard, FaCheck, FaInfoCircle, FaHistory, FaShieldAlt } from "react-icons/fa";
import { IoWalletOutline } from "react-icons/io5";
import Input from "@/components/elements/form/input/input";
import { Button } from "@/components/elements/button/Button";
import Link from "next/link";

const MIN_DEPOSIT_TOMAN = 1000;
const MAX_DEPOSIT_TOMAN = 400000000;
const MAX_WITHDRAW_TOMAN = 25000000;

export default function DepositWithdrawPage() {
    const [activeTab, setActiveTab] = useState('deposit');
    const [amount, setAmount] = useState('');
    const [selectedCard, setSelectedCard] = useState('');
    const [bankCards, setBankCards] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [formError, setFormError] = useState(null);
    const [formSuccess, setFormSuccess] = useState(null);

    const formatNumber = (num) => {
        try { return new Intl.NumberFormat('fa-IR').format(num); } catch { return String(num); }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        try {
            return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
        } catch { return ''; }
    };

    const normalizeDigits = (value) => String(value ?? '')
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
        .replace(/[^\d]/g, '');

    const handleAmountChange = (e) => {
        setAmount(normalizeDigits(e?.target?.value));
        setFormError(null);
        setFormSuccess(null);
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

    const loadData = async (authToken, userId) => {
        if (!authToken || !userId) return;
        setLoading(true);
        setError(null);
        try {
            const headers = { 'Authorization': `Bearer ${authToken}` };
            const [dashRes, txRes, cardsRes] = await Promise.all([
                fetch(`/api/users/dashboard/${userId}`, { headers }),
                fetch(`/api/users/${userId}/transactions/fiat?take=10`, { headers }),
                fetch(`/api/users/${userId}/bank-cards`, { headers }),
            ]);

            const dashData = await dashRes.json().catch(() => ({}));
            if (!dashRes.ok) throw new Error(dashData?.error || dashData?.message || 'خطا در دریافت اطلاعات');
            setDashboard(dashData);

            const txData = await txRes.json().catch(() => ({}));
            if (txRes.ok) {
                setTransactions(Array.isArray(txData?.items) ? txData.items : []);
            }

            const cardsData = await cardsRes.json().catch(() => []);
            if (cardsRes.ok && Array.isArray(cardsData)) {
                setBankCards(cardsData);
                const defaultCard = cardsData.find((c) => c.isDefault) || cardsData[0];
                setSelectedCard((prev) => {
                    if (prev && cardsData.some((c) => c.id === prev)) return prev;
                    return defaultCard?.id || '';
                });
            }
        } catch (e) {
            setError(e.message || 'خطا در دریافت اطلاعات');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData(token, user?.id);
    }, [token, user?.id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isProcessing) return;

        setFormError(null);
        setFormSuccess(null);

        if (!token || !user?.id) {
            setFormError('نشست شما معتبر نیست؛ لطفاً دوباره وارد حساب شوید');
            return;
        }

        const numericAmount = Number(amount);
        if (!amount || !Number.isFinite(numericAmount) || numericAmount <= 0 || !Number.isInteger(numericAmount)) {
            setFormError('مبلغ را به‌درستی و به تومان وارد کنید');
            return;
        }

        if (activeTab === 'deposit') {
            if (numericAmount < MIN_DEPOSIT_TOMAN) {
                setFormError(`حداقل مبلغ واریز ${formatNumber(MIN_DEPOSIT_TOMAN)} تومان است`);
                return;
            }
            if (numericAmount > MAX_DEPOSIT_TOMAN) {
                setFormError(`حداکثر مبلغ هر تراکنش ${formatNumber(MAX_DEPOSIT_TOMAN)} تومان است`);
                return;
            }

            setIsProcessing(true);
            try {
                const res = await fetch('/api/payments/zibal/request', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    body: JSON.stringify({ amount: numericAmount }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data?.paymentUrl) {
                    throw new Error(data?.message || data?.error || 'خطا در ایجاد درخواست پرداخت');
                }
                // انتقال به درگاه پرداخت زیبال
                window.location.href = data.paymentUrl;
            } catch (err) {
                setFormError(err.message || 'خطا در ارتباط با درگاه پرداخت');
                setIsProcessing(false);
            }
            return;
        }

        // برداشت وجه (ثبت درخواست تسویه به کارت بانکی)
        if (numericAmount > MAX_WITHDRAW_TOMAN) {
            setFormError(`حداکثر مبلغ برداشت ${formatNumber(MAX_WITHDRAW_TOMAN)} تومان است`);
            return;
        }
        if (dashboard?.fiatBalance != null && numericAmount > Number(dashboard.fiatBalance)) {
            setFormError('موجودی کیف پول تومانی برای این برداشت کافی نیست');
            return;
        }
        if (!selectedCard) {
            setFormError('ابتدا یک کارت بانکی برای برداشت ثبت و انتخاب کنید');
            return;
        }

        setIsProcessing(true);
        try {
            const res = await fetch(`/api/users/${user.id}/settlement`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: 'fiat',
                    amount: numericAmount,
                    bankCardId: selectedCard,
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.message || data?.error || 'خطا در ثبت درخواست برداشت');
            }
            setFormSuccess(data?.message || 'درخواست برداشت با موفقیت ثبت شد');
            setAmount('');
            await loadData(token, user.id);
        } catch (err) {
            setFormError(err.message || 'خطا در ثبت درخواست برداشت');
        } finally {
            setIsProcessing(false);
        }
    };

    const txTypeLabel = (type) => {
        if (type === 'DEPOSIT') return 'واریز';
        if (type === 'WITHDRAW') return 'برداشت';
        if (type === 'TRANSFER') return 'انتقال';
        if (type === 'REFERRAL_BONUS') return 'پاداش معرفی';
        return type || '-';
    };

    const txStatusLabel = (status) => {
        if (status === 'COMPLETED') return 'تکمیل شده';
        if (status === 'PENDING') return 'در حال پردازش';
        if (status === 'CANCELED') return 'لغو شده';
        return 'ناموفق';
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-1">واریز و برداشت</h1>
                <p className="text-slate-500">واریز و برداشت وجه به حساب کاربری</p>
            </div>

            {/* Wallet summary */}
            <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-50 p-3 rounded-lg">
                            <IoWalletOutline className="text-blue-500 text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">موجودی تومانی شما</p>
                            <p className="text-xl font-bold">{dashboard?.fiatBalance != null ? `${formatNumber(Math.round(dashboard.fiatBalance))} تومان` : '-'}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="bg-[#b47d27]/10 p-3 rounded-lg">
                            <FaCreditCard className="text-[#b47d27] text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">کارت‌های بانکی</p>
                            <Link href="/user/bank-cards" className="text-[#b47d27] hover:underline">
                                مدیریت کارت‌ها
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Deposit/Withdraw tabs */}
            <div className="flex border-b">
                <button
                    type="button"
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'deposit' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => { setActiveTab('deposit'); setFormError(null); setFormSuccess(null); }}
                >
                    واریز وجه
                </button>
                <button
                    type="button"
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'withdraw' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => { setActiveTab('withdraw'); setFormError(null); setFormSuccess(null); }}
                >
                    برداشت وجه
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form section */}
                <div className="lg:col-span-2">
                    <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                            {activeTab === 'deposit' ? (
                                <>
                                    <FaArrowDown className="text-green-500" />
                                    واریز وجه به حساب
                                </>
                            ) : (
                                <>
                                    <FaArrowUp className="text-orange-500" />
                                    برداشت وجه از حساب
                                </>
                            )}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Info box */}
                            <div className={`p-4 rounded-lg flex items-center gap-2 text-sm ${
                                activeTab === 'deposit' ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'
                            }`}>
                                {activeTab === 'deposit' ? <FaShieldAlt /> : <FaInfoCircle />}
                                <p>
                                    {activeTab === 'deposit'
                                        ? 'پرداخت آنلاین از طریق درگاه امن زیبال انجام می‌شود و مبلغ بلافاصله پس از تایید به کیف پول تومانی شما افزوده می‌شود.'
                                        : 'وجه درخواستی پس از بررسی و تایید، به حساب بانکی شما واریز خواهد شد.'
                                    }
                                </p>
                            </div>

                            {error && (
                                <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                                    {error}
                                </div>
                            )}

                            {formError && (
                                <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm">
                                    {formError}
                                </div>
                            )}

                            {formSuccess && (
                                <div className="p-3 rounded-lg bg-green-50 text-green-700 text-sm flex items-center gap-2">
                                    <FaCheck />
                                    {formSuccess}
                                </div>
                            )}

                            {/* Amount input */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    {activeTab === 'deposit' ? 'مبلغ واریزی (تومان)' : 'مبلغ برداشت (تومان)'}
                                </label>
                                <div className="relative">
                                    <Input
                                        size="lg"
                                        placeholder="مبلغ را وارد کنید"
                                        value={amount}
                                        onChange={handleAmountChange}
                                        inputMode="numeric"
                                    />
                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        تومان
                                    </div>
                                </div>
                                <p className="mt-1 text-xs text-slate-500">
                                    {activeTab === 'deposit'
                                        ? `حداقل مبلغ واریز: ${formatNumber(MIN_DEPOSIT_TOMAN)} تومان`
                                        : `حداکثر مبلغ برداشت: ${formatNumber(MAX_WITHDRAW_TOMAN)} تومان`
                                    }
                                </p>
                            </div>

                            {/* Bank card selection (withdraw only) */}
                            {activeTab === 'withdraw' && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        برداشت به کارت
                                    </label>
                                    <div className="space-y-3">
                                        {bankCards.map((card) => (
                                            <div
                                                key={card.id}
                                                className={`border rounded-lg p-3 cursor-pointer ${
                                                    selectedCard === card.id
                                                        ? 'border-[#b47d27] bg-[#b47d27]/5'
                                                        : 'border-slate-200 hover:border-slate-300'
                                                }`}
                                                onClick={() => setSelectedCard(card.id)}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                                                            selectedCard === card.id ? 'border-[#b47d27]' : 'border-slate-300'
                                                        }`}>
                                                            {selectedCard === card.id && (
                                                                <div className="w-3 h-3 rounded-full bg-[#b47d27]"></div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{card.bankName || 'کارت بانکی'}</p>
                                                            <p className="text-slate-500 text-sm">{card.cardNumber}</p>
                                                            {card.cardHolderName && (
                                                                <p className="text-slate-400 text-xs">{card.cardHolderName}</p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    {card.isDefault && (
                                                        <span className="bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded">
                                                            پیش‌فرض
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                        {!loading && bankCards.length === 0 && (
                                            <div className="text-slate-500 text-sm bg-slate-50 p-3 rounded-lg">
                                                هنوز کارت بانکی ثبت نکرده‌اید.
                                            </div>
                                        )}
                                        <Link href="/user/bank-cards" className="text-[#b47d27] text-sm hover:underline flex items-center gap-1">
                                            <FaCreditCard />
                                            افزودن کارت جدید
                                        </Link>
                                    </div>
                                </div>
                            )}

                            {/* Submit button */}
                            <div className="flex justify-end">
                                <Button
                                    type="submit"
                                    classes={`py-3 px-8 font-bold ${
                                        activeTab === 'deposit'
                                            ? 'bg-green-600 hover:bg-green-700'
                                            : 'bg-[#b47d27] hover:bg-[#a06c1e]'
                                    } text-white transition-all ${isProcessing ? 'opacity-70 cursor-not-allowed' : ''}`}
                                    disabled={!amount || isProcessing}
                                >
                                    {isProcessing ? 'در حال اتصال به درگاه...' : (
                                        activeTab === 'deposit' ? 'پرداخت آنلاین' : 'ثبت درخواست برداشت'
                                    )}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>

                {/* Recent transactions */}
                <div>
                    <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <FaHistory className="text-slate-400" />
                            تراکنش‌های اخیر
                        </h2>

                        <div className="space-y-4">
                            {transactions.map((tx) => (
                                <div key={tx.id} className="border-b pb-4 last:border-0">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                            tx.type === 'DEPOSIT' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                                        }`}>
                                            {txTypeLabel(tx.type)}
                                        </span>
                                        <span className={`flex items-center gap-1 text-xs ${
                                            tx.status === 'COMPLETED' ? 'text-green-500' : tx.status === 'PENDING' ? 'text-amber-500' : 'text-red-500'
                                        }`}>
                                            <span className={`inline-block w-2 h-2 rounded-full ${
                                                tx.status === 'COMPLETED' ? 'bg-green-500' : tx.status === 'PENDING' ? 'bg-amber-500' : 'bg-red-500'
                                            }`}></span>
                                            {txStatusLabel(tx.status)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="font-bold">{formatNumber(Math.round(tx.amount))} تومان</span>
                                        <span className="text-slate-500 text-sm">{formatDate(tx.createdAt)}</span>
                                    </div>
                                    {tx.description && (
                                        <div className="text-xs text-slate-500 mt-1">
                                            {tx.description}
                                        </div>
                                    )}
                                    {tx.referenceId && (
                                        <div className="text-xs text-slate-500 mt-1">
                                            کد پیگیری: {tx.referenceId}
                                        </div>
                                    )}
                                </div>
                            ))}
                            {transactions.length === 0 && (
                                <div className="text-slate-400 text-center py-6 text-sm">
                                    {loading ? 'در حال بارگذاری...' : 'تراکنش اخیر یافت نشد'}
                                </div>
                            )}
                        </div>

                        <div className="mt-4 text-center">
                            <Link href="/user/reports" className="text-[#b47d27] text-sm hover:underline">
                                مشاهده همه تراکنش‌ها
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
