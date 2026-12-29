"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import {
    FaChartLine,
    FaInfoCircle,
    FaSpinner,
    FaExclamationTriangle,
    FaCheckCircle,
    FaTimes,
} from "react-icons/fa";
import { BsCoin, BsArrowLeftRight } from "react-icons/bs";
import Input from "@/components/elements/form/input/input";
import { Button } from "@/components/elements/button/Button";
import PriceValue, { Skeleton } from "@/components/common/PriceValue";
import { useGoldPrice } from "@/hooks/useGoldPrice";
import { fa2en, faNum } from "@/lib/format";

// ۱ گرم طلا = ۱۰۰۰ سوت؛ حداقل خرید ۱۰ سوت معادل ۰٫۰۱ گرم است.
const SOT_PER_GRAM = 1000;
const MIN_BUY_SOT = 10;
const MIN_BUY_GOLD_AMOUNT = MIN_BUY_SOT / SOT_PER_GRAM;
const MIN_SELL_GOLD_AMOUNT = 0.1;
const BUY_COMMISSION_RATE = 0.01; // 1% کارمزد خرید
const BUY_GATEWAY_FEE = 10000; // هزینه ثابت درگاه پرداخت (تومان)
const SELL_COMMISSION_RATE = 0.005; // 0.5% کارمزد فروش

const sanitizeGoldInput = (raw) => {
    const en = fa2en(raw).replace(/[^0-9.]/g, "");
    const parts = en.split(".");
    return parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : en;
};

const sanitizeTomanInput = (raw) => fa2en(raw).replace(/[^0-9]/g, "");

// نمایش مبلغ تومانی با جداکننده هزارگان (مثلاً 1,250,000) برای خوانایی بهتر
const formatTomanInput = (raw) => {
    const digits = sanitizeTomanInput(raw).replace(/^0+(?=\d)/, "");
    if (!digits) return "";
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

const parseTomanInput = (raw) => {
    const digits = sanitizeTomanInput(raw);
    return digits ? parseFloat(digits) : 0;
};

const trimGold = (value) => {
    if (!Number.isFinite(value) || value <= 0) return "";
    // Keep enough precision that a Toman-entered amount always rounds back to
    // the exact same Toman amount when the server prices the gold.
    return String(Math.round(value * 1e8) / 1e8);
};

const formatGoldDisplay = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "—";
    return `${faNum(Number(num.toFixed(4)))} گرم`;
};

export default function TradePage() {
    const [tabIndex, setTabIndex] = useState(0);
    const [goldAmount, setGoldAmount] = useState("");
    const [fiatAmount, setFiatAmount] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [userGoldBalance, setUserGoldBalance] = useState(null);
    const [userFiatBalance, setUserFiatBalance] = useState(null);
    const [balanceLoading, setBalanceLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [confirmOpen, setConfirmOpen] = useState(false);
    // Buy flow can pay directly through Zibal without a pre-charged wallet.
    const [paymentMethod, setPaymentMethod] = useState('gateway');

    // Shared live price: same source/state as the top price bar, refreshed in
    // the background (server updates Zarbaha at most once every 600s).
    const { price, changePercent, loading: priceLoading } = useGoldPrice({ pollMs: 15000 });
    const hasPrice = Number.isFinite(price) && price > 0;
    const minBuyToman = hasPrice ? Math.round(MIN_BUY_GOLD_AMOUNT * price) : null;

    const lastEdited = useRef("gold");
    const lastAppliedPriceRef = useRef(null);

    const isBuy = tabIndex === 0;

    const goldAmountNum = useMemo(() => {
        const value = parseFloat(fa2en(goldAmount));
        return Number.isFinite(value) && value > 0 ? value : 0;
    }, [goldAmount]);

    const fiatAmountNum = useMemo(() => {
        const value = parseTomanInput(fiatAmount);
        return Number.isFinite(value) && value > 0 ? value : 0;
    }, [fiatAmount]);

    const baseAmount = Math.round(fiatAmountNum);
    const buyCommission = Math.round(baseAmount * BUY_COMMISSION_RATE);
    const buyGatewayFee = baseAmount > 0 ? BUY_GATEWAY_FEE : 0;
    const buyTotal = baseAmount > 0 ? baseAmount + buyCommission + buyGatewayFee : 0;
    const sellCommission = Math.round(baseAmount * SELL_COMMISSION_RATE);
    const sellNet = baseAmount > 0 ? baseAmount - sellCommission : 0;

    const fiatBalanceNum = userFiatBalance != null ? Number(userFiatBalance) : null;
    const goldBalanceNum = userGoldBalance != null ? Number(userGoldBalance) : null;

    const walletInsufficient =
        isBuy && hasPrice && baseAmount > 0 && fiatBalanceNum != null && fiatBalanceNum < buyTotal;
    const fiatShortfall = walletInsufficient ? buyTotal - fiatBalanceNum : 0;

    const usingGateway = isBuy && paymentMethod === 'gateway';
    const insufficientFiat = isBuy && paymentMethod === 'wallet' && walletInsufficient;

    const insufficientGold =
        !isBuy && goldAmountNum > 0 && goldBalanceNum != null && goldAmountNum > goldBalanceNum;
    const goldShortfall = insufficientGold ? goldAmountNum - goldBalanceNum : 0;

    // If the user selected wallet payment but the balance is not enough, fall back to gateway.
    useEffect(() => {
        if (isBuy && paymentMethod === 'wallet' && walletInsufficient) {
            setPaymentMethod('gateway');
        }
    }, [isBuy, paymentMethod, walletInsufficient]);

    const changePct = changePercent != null ? Number(changePercent) : null;
    const hasChange = changePct != null && Number.isFinite(changePct);
    const changePositive = hasChange && changePct >= 0;

    useEffect(() => {
        // read auth data
        const getCookie = (name) => {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop().split(";").shift();
            return null;
        };
        setToken(getCookie("userToken"));
        const uStr = localStorage.getItem("user");
        if (uStr) {
            try { setUser(JSON.parse(uStr)); } catch {}
        }
    }, []);

    const fetchDashboard = useCallback(async () => {
        if (!user?.id || !token) return;
        setBalanceLoading(true);
        try {
            const res = await fetch(`/api/users/dashboard/${user.id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            const data = await res.json();
            if (res.ok && data) {
                if (data.goldBalance != null && Number.isFinite(Number(data.goldBalance))) {
                    setUserGoldBalance(Number(data.goldBalance));
                }
                if (data.fiatBalance != null && Number.isFinite(Number(data.fiatBalance))) {
                    setUserFiatBalance(Number(data.fiatBalance));
                }
            }
        } catch {
            /* keep previous balances */
        } finally {
            setBalanceLoading(false);
        }
    }, [user?.id, token]);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    // Keep the calculated field in sync when the live price updates.
    useEffect(() => {
        if (!hasPrice) return;
        if (lastAppliedPriceRef.current === price) return;
        lastAppliedPriceRef.current = price;

        if (lastEdited.current === "fiat") {
            const toman = parseTomanInput(fiatAmount);
            if (Number.isFinite(toman) && toman > 0) {
                setGoldAmount(trimGold(toman / price));
            }
        } else {
            const grams = parseFloat(goldAmount);
            if (Number.isFinite(grams) && grams > 0) {
                setFiatAmount(formatTomanInput(String(Math.round(grams * price))));
            }
        }
    }, [hasPrice, price, goldAmount, fiatAmount]);

    useEffect(() => {
        if (!confirmOpen) return;
        const onKey = (e) => {
            if (e.key === "Escape" && !isProcessing) setConfirmOpen(false);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [confirmOpen, isProcessing]);

    const handleGoldAmountChange = (e) => {
        const clean = sanitizeGoldInput(e.target.value);
        lastEdited.current = "gold";
        setGoldAmount(clean);
        setError(null);
        setSuccess(null);

        if (hasPrice) {
            const grams = parseFloat(clean);
            setFiatAmount(Number.isFinite(grams) && grams > 0 ? formatTomanInput(String(Math.round(grams * price))) : "");
        } else if (!clean) {
            setFiatAmount("");
        }
    };

    const handleFiatAmountChange = (e) => {
        const clean = sanitizeTomanInput(e.target.value);
        lastEdited.current = "fiat";
        setFiatAmount(clean ? formatTomanInput(clean) : "");
        setError(null);
        setSuccess(null);

        if (hasPrice) {
            const toman = parseFloat(clean);
            setGoldAmount(Number.isFinite(toman) && toman > 0 ? trimGold(toman / price) : "");
        } else if (!clean) {
            setGoldAmount("");
        }
    };

    const handleTabSelect = (index) => {
        if (index === tabIndex) return;
        setTabIndex(index);
        setGoldAmount("");
        setFiatAmount("");
        setError(null);
        setSuccess(null);
        setConfirmOpen(false);
        lastEdited.current = "gold";
    };

    const validateTrade = () => {
        if (!hasPrice) {
            setError("قیمت لحظه‌ای طلا هنوز دریافت نشده است. لطفاً چند لحظه صبر کنید.");
            return false;
        }
        if (!goldAmountNum || goldAmountNum <= 0) {
            setError("لطفاً مقدار طلا را وارد کنید.");
            return false;
        }
        if (isBuy && goldAmountNum < MIN_BUY_GOLD_AMOUNT) {
            setError(
                minBuyToman != null
                    ? `حداقل مقدار خرید ${faNum(MIN_BUY_SOT)} سوت (۰٫۰۱ گرم) معادل ${faNum(minBuyToman)} تومان است.`
                    : `حداقل مقدار خرید ${faNum(MIN_BUY_SOT)} سوت (۰٫۰۱ گرم) است.`
            );
            return false;
        }
        if (!isBuy && goldAmountNum < MIN_SELL_GOLD_AMOUNT) {
            setError("حداقل مقدار فروش ۰٫۱ گرم است.");
            return false;
        }
        if (!fiatAmountNum || fiatAmountNum <= 0) {
            setError("لطفاً مبلغ تومانی را وارد کنید.");
            return false;
        }
        if (isBuy && paymentMethod === 'wallet' && insufficientFiat) {
            setError("موجودی کیف پول تومانی برای این خرید کافی نیست؛ لطفاً پرداخت از درگاه را انتخاب کنید.");
            return false;
        }
        if (!isBuy && insufficientGold) {
            setError("موجودی طلای شما برای این فروش کافی نیست.");
            return false;
        }
        return true;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError(null);
        setSuccess(null);
        if (!validateTrade()) return;
        setConfirmOpen(true);
    };

    const executeTrade = async () => {
        if (!user?.id || !token) {
            setConfirmOpen(false);
            setError("خطا در احراز هویت. لطفاً دوباره وارد شوید.");
            return;
        }

        setConfirmOpen(false);
        setIsProcessing(true);
        setError(null);
        let redirectingToGateway = false;

        try {
            const tradeData = {
                goldAmount: goldAmountNum,
                fiatAmount: baseAmount,
                goldPrice: price,
            };

            // Direct gateway purchase: no wallet balance required, order persisted then redirected.
            if (isBuy && paymentMethod === 'gateway') {
                const res = await fetch(`/api/users/${user.id}/trade/buy-gold/gateway`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({ goldAmount: goldAmountNum }),
                });

                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data?.message || data?.error || "خطا در اتصال به درگاه پرداخت");
                }
                if (!data?.paymentUrl) {
                    throw new Error("لینک پرداخت از درگاه دریافت نشد");
                }

                setSuccess("در حال انتقال به درگاه پرداخت آنلاین...");
                redirectingToGateway = true;
                window.location.assign(data.paymentUrl);
                return;
            }

            const endpoint = isBuy ? "buy-gold" : "sell-gold";
            const res = await fetch(`/api/users/${user.id}/trade/${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(tradeData),
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data?.message || data?.error || "خطا در انجام معامله");
            }

            setSuccess(
                data?.message || (isBuy ? "خرید طلا با موفقیت انجام شد." : "فروش طلا با موفقیت انجام شد.")
            );
            setGoldAmount("");
            setFiatAmount("");

            if (data?.newGoldBalance !== undefined) {
                setUserGoldBalance(Number(data.newGoldBalance));
            }
            if (data?.newFiatBalance !== undefined) {
                setUserFiatBalance(Number(data.newFiatBalance));
            }
            fetchDashboard();
        } catch (err) {
            console.error("Trade error:", err);
            setError(err.message || "خطا در انجام معامله");
        } finally {
            if (!redirectingToGateway) {
                setIsProcessing(false);
            }
        }
    };

    const submitDisabled =
        !goldAmount || isProcessing || !hasPrice || insufficientFiat || insufficientGold;

    const summaryBox = (
        <div className="bg-[#b47d27]/5 p-4 rounded-xl border border-[#b47d27]/10 space-y-3">
            <div className="flex items-center justify-between gap-3">
                <span className="text-slate-600">قیمت هر گرم طلای 18 عیار:</span>
                <PriceValue
                    value={price}
                    loading={priceLoading}
                    unit="تومان"
                    className="font-bold"
                    skeletonClassName="h-5 w-24"
                />
            </div>

            {isBuy ? (
                <>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-600">مبلغ طلا ({baseAmount > 0 ? formatGoldDisplay(goldAmountNum) : "۰ گرم"}):</span>
                        <span className="font-bold">{faNum(baseAmount)} تومان</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-600">کارمزد معامله (۱٪):</span>
                        <span className="font-bold">{faNum(buyCommission)} تومان</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-600">هزینه درگاه پرداخت:</span>
                        <span className="font-bold">{faNum(BUY_GATEWAY_FEE)} تومان</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#b47d27]/15">
                        <span className="font-bold text-slate-700">مبلغ قابل پرداخت (شامل کارمزد و هزینه درگاه):</span>
                        <span className="font-bold text-[#b47d27] text-lg whitespace-nowrap">{faNum(buyTotal)} تومان</span>
                    </div>
                </>
            ) : (
                <>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-600">مبلغ فروش ({baseAmount > 0 ? formatGoldDisplay(goldAmountNum) : "۰ گرم"}):</span>
                        <span className="font-bold">{faNum(baseAmount)} تومان</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-slate-600">کارمزد معامله (۰٫۵٪):</span>
                        <span className="font-bold">{faNum(sellCommission)} تومان</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#b47d27]/15">
                        <span className="font-bold text-slate-700">مبلغ قابل دریافت (کسر کارمزد):</span>
                        <span className="font-bold text-[#b47d27] text-lg whitespace-nowrap">{faNum(sellNet)} تومان</span>
                    </div>
                </>
            )}
        </div>
    );

    const balanceHint = (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            {isBuy ? (
                <>
                    <span>
                        موجودی کیف پول تومانی:{" "}
                        {balanceLoading && fiatBalanceNum == null ? (
                            <Skeleton className="h-3 w-20 align-middle" />
                        ) : fiatBalanceNum != null ? (
                            <span className="font-bold text-slate-700">{faNum(Math.round(fiatBalanceNum))} تومان</span>
                        ) : (
                            "—"
                        )}
                    </span>
                    <span className="text-[#b47d27] font-bold">
                        پرداخت آنلاین از درگاه بدون نیاز به شارژ کیف پول
                    </span>
                </>
            ) : (
                <span>
                    موجودی طلای شما:{" "}
                    {balanceLoading && goldBalanceNum == null ? (
                        <Skeleton className="h-3 w-20 align-middle" />
                    ) : goldBalanceNum != null ? (
                        <span className="font-bold text-slate-700">{formatGoldDisplay(goldBalanceNum)}</span>
                    ) : (
                        "—"
                    )}
                </span>
            )}
        </div>
    );

    const formMessages = (
        <>
            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 flex items-start gap-3" role="alert">
                    <FaExclamationTriangle className="mt-1 text-red-500 shrink-0" />
                    <p className="text-sm text-red-700 flex-1 leading-6">{error}</p>
                    <button
                        type="button"
                        onClick={() => setError(null)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                        aria-label="بستن پیام"
                    >
                        <FaTimes />
                    </button>
                </div>
            )}
            {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 flex items-start gap-3" role="status">
                    <FaCheckCircle className="mt-1 text-emerald-500 shrink-0" />
                    <p className="text-sm text-emerald-700 flex-1 leading-6">{success}</p>
                    <button
                        type="button"
                        onClick={() => setSuccess(null)}
                        className="text-emerald-400 hover:text-emerald-600 transition-colors"
                        aria-label="بستن پیام"
                    >
                        <FaTimes />
                    </button>
                </div>
            )}
        </>
    );

    const insufficientWarning = (
        <>
            {isBuy && walletInsufficient && (
                <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 flex items-start gap-3" role="status">
                    <div className="rounded-full bg-blue-100 p-2 text-blue-600 shrink-0">
                        <FaInfoCircle />
                    </div>
                    <div className="flex-1 space-y-1">
                        <p className="font-bold text-blue-800">پرداخت مستقیم از درگاه پرداخت</p>
                        <p className="text-sm text-blue-700 leading-6">
                            موجودی کیف پول تومانی شما ({faNum(Math.round(fiatBalanceNum))} تومان) برای این خرید کافی نیست؛
                            مبلغ مورد نیاز ({faNum(buyTotal)} تومان) مستقیماً از درگاه پرداخت آنلاین دریافت می‌شود و پس از
                            پرداخت، طلا به کیف پول طلایی شما اضافه می‌شود.
                        </p>
                        {fiatShortfall > 0 && (
                            <p className="text-xs text-blue-600">
                                کمبود موجودی کیف پول: {faNum(fiatShortfall)} تومان (نیازی به شارژ نیست)
                            </p>
                        )}
                    </div>
                </div>
            )}
            {insufficientGold && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3" role="alert">
                    <div className="rounded-full bg-amber-100 p-2 text-amber-600 shrink-0">
                        <FaExclamationTriangle />
                    </div>
                    <div className="flex-1 space-y-1">
                        <p className="font-bold text-amber-800">موجودی طلای شما کافی نیست</p>
                        <p className="text-sm text-amber-700 leading-6">
                            موجودی شما: {formatGoldDisplay(goldBalanceNum)}
                            <span className="mx-1">·</span>
                            مقدار درخواستی: {formatGoldDisplay(goldAmountNum)}
                        </p>
                        <p className="text-sm text-amber-700 leading-6">
                            کمبود: <span className="font-bold">{formatGoldDisplay(goldShortfall)}</span>
                        </p>
                    </div>
                </div>
            )}
        </>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-1">خرید و فروش طلا</h1>
                <p className="text-slate-500">خرید و فروش آنلاین طلا با قیمت لحظه‌ای</p>
            </div>

            {/* Current price info */}
            <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#b47d27]/10 p-3 rounded-lg">
                            <BsCoin className="text-[#b47d27] text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm flex items-center gap-2">
                                قیمت لحظه‌ای طلای 18 عیار
                                {priceLoading && hasPrice && (
                                    <FaSpinner className="animate-spin text-[#b47d27] text-xs" />
                                )}
                            </p>
                            <p className="text-xl font-bold">
                                <PriceValue
                                    value={price}
                                    loading={priceLoading}
                                    unit="تومان"
                                    skeletonClassName="h-6 w-32"
                                />
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-lg ${hasChange && !changePositive ? "bg-red-50" : "bg-green-50"}`}>
                            <FaChartLine className={`text-2xl ${hasChange && !changePositive ? "text-red-500" : "text-green-500"}`} />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">تغییرات امروز</p>
                            <p className="text-xl font-bold">
                                {priceLoading && !hasPrice ? (
                                    <Skeleton className="h-6 w-20" />
                                ) : hasChange ? (
                                    <span className={changePositive ? "text-green-500" : "text-red-500"}>
                                        {changePositive ? "+" : "−"}{faNum(Number(Math.abs(changePct).toFixed(2)))}٪
                                    </span>
                                ) : (
                                    <span className="text-slate-400">—</span>
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="bg-blue-50 p-3 rounded-lg">
                            <BsArrowLeftRight className="text-blue-500 text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">موجودی طلای شما</p>
                            <p className="text-xl font-bold">
                                {balanceLoading && goldBalanceNum == null ? (
                                    <Skeleton className="h-6 w-24" />
                                ) : goldBalanceNum != null ? (
                                    formatGoldDisplay(goldBalanceNum)
                                ) : (
                                    <span className="text-slate-400">—</span>
                                )}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Trade form */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                <Tabs
                    selectedIndex={tabIndex}
                    onSelect={handleTabSelect}
                    className="react-tabs"
                >
                    <TabList className="flex border-b mb-6">
                        <Tab className={`pb-2 px-4 text-lg font-bold cursor-pointer ${tabIndex === 0 ? "border-b-2 border-[#b47d27] text-[#b47d27]" : "text-slate-400"}`}>
                            خرید طلا
                        </Tab>
                        <Tab className={`pb-2 px-4 text-lg font-bold cursor-pointer ${tabIndex === 1 ? "border-b-2 border-[#b47d27] text-[#b47d27]" : "text-slate-400"}`}>
                            فروش طلا
                        </Tab>
                    </TabList>

                    <TabPanel>
                        <form onSubmit={handleSubmit} noValidate className="space-y-6">
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex items-center gap-2 text-sm">
                                <FaInfoCircle className="text-blue-500 shrink-0" />
                                <p>با خرید طلا، سرمایه خود را در برابر تورم و نوسانات ارزی حفظ کنید.</p>
                            </div>

                            {formMessages}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        مقدار طلا (گرم)
                                    </label>
                                    <div className="relative">
                                        <Input
                                            size="lg"
                                            placeholder="مقدار طلا را وارد کنید"
                                            value={goldAmount}
                                            onChange={handleGoldAmountChange}
                                            inputMode="decimal"
                                            autoComplete="off"
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            گرم
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">
                                        حداقل مقدار خرید: {faNum(MIN_BUY_SOT)} سوت (۰٫۰۱ گرم)
                                        {minBuyToman != null ? (
                                            <>
                                                {" "}· معادل{" "}
                                                <span className="font-bold text-[#b47d27]">
                                                    {faNum(minBuyToman)} تومان
                                                </span>{" "}
                                                با قیمت روز
                                            </>
                                        ) : priceLoading ? (
                                            " · در حال دریافت قیمت..."
                                        ) : null}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        مبلغ طلا (تومان)
                                    </label>
                                    <div className="relative">
                                        <Input
                                            size="lg"
                                            placeholder="مبلغ را وارد کنید"
                                            value={fiatAmount}
                                            onChange={handleFiatAmountChange}
                                            inputMode="numeric"
                                            autoComplete="off"
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            تومان
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">
                                        مبلغ طلا بدون کارمزد و هزینه درگاه
                                    </p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    روش پرداخت
                                </label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod("gateway")}
                                        className={`text-right rounded-xl border p-4 transition-all ${
                                            paymentMethod === "gateway"
                                                ? "border-[#b47d27] bg-[#b47d27]/5 ring-1 ring-[#b47d27]/30"
                                                : "border-slate-200 bg-white hover:border-slate-300"
                                        }`}
                                        aria-pressed={paymentMethod === "gateway"}
                                    >
                                        <div className="flex items-center gap-2 font-bold text-slate-800">
                                            <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === "gateway" ? "border-[#b47d27]" : "border-slate-300"}`}>
                                                {paymentMethod === "gateway" && <span className="w-2 h-2 rounded-full bg-[#b47d27]" />}
                                            </span>
                                            پرداخت آنلاین از درگاه
                                        </div>
                                        <p className="mt-2 text-xs text-slate-500 leading-5">
                                            بدون نیاز به موجودی کیف پول؛ انتقال مستقیم به درگاه امن پرداخت. مبلغ نهایی در درگاه بر اساس قیمت لحظه‌ای سرور محاسبه می‌شود.
                                        </p>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod("wallet")}
                                        disabled={fiatBalanceNum == null || walletInsufficient}
                                        className={`text-right rounded-xl border p-4 transition-all disabled:opacity-60 disabled:cursor-not-allowed ${
                                            paymentMethod === "wallet"
                                                ? "border-[#b47d27] bg-[#b47d27]/5 ring-1 ring-[#b47d27]/30"
                                                : "border-slate-200 bg-white hover:border-slate-300"
                                        }`}
                                        aria-pressed={paymentMethod === "wallet"}
                                    >
                                        <div className="flex items-center gap-2 font-bold text-slate-800">
                                            <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentMethod === "wallet" ? "border-[#b47d27]" : "border-slate-300"}`}>
                                                {paymentMethod === "wallet" && <span className="w-2 h-2 rounded-full bg-[#b47d27]" />}
                                            </span>
                                            پرداخت از کیف پول تومانی
                                        </div>
                                        <p className="mt-2 text-xs text-slate-500 leading-5">
                                            {fiatBalanceNum == null
                                                ? "در حال دریافت موجودی کیف پول..."
                                                : walletInsufficient
                                                    ? `موجودی کافی نیست (${faNum(Math.round(fiatBalanceNum))} تومان)`
                                                    : `موجودی قابل استفاده: ${faNum(Math.round(fiatBalanceNum))} تومان`}
                                        </p>
                                    </button>
                                </div>
                            </div>

                            {balanceHint}

                            {summaryBox}
                            {insufficientWarning}

                            <div className="flex justify-end">
                                <Button
                                    classes="py-3 px-8 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                    disabled={submitDisabled}
                                >
                                    <span className="inline-flex items-center justify-center gap-2">
                                        {isProcessing && <FaSpinner className="animate-spin" />}
                                        {isProcessing ? "در حال پردازش..." : isBuy ? (usingGateway ? "خرید و پرداخت آنلاین" : "خرید طلا") : "خرید طلا"}
                                    </span>
                                </Button>
                            </div>
                        </form>
                    </TabPanel>

                    <TabPanel>
                        <form onSubmit={handleSubmit} noValidate className="space-y-6">
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex items-center gap-2 text-sm">
                                <FaInfoCircle className="text-blue-500 shrink-0" />
                                <p>فروش طلا با بهترین قیمت و واریز آنی به حساب شما.</p>
                            </div>

                            {formMessages}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        مقدار طلا (گرم)
                                    </label>
                                    <div className="relative">
                                        <Input
                                            size="lg"
                                            placeholder="مقدار طلا را وارد کنید"
                                            value={goldAmount}
                                            onChange={handleGoldAmountChange}
                                            inputMode="decimal"
                                            autoComplete="off"
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            گرم
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">
                                        حداقل مقدار فروش: ۰٫۱ گرم
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        مبلغ فروش (تومان)
                                    </label>
                                    <div className="relative">
                                        <Input
                                            size="lg"
                                            placeholder="مبلغ را وارد کنید"
                                            value={fiatAmount}
                                            onChange={handleFiatAmountChange}
                                            inputMode="numeric"
                                            autoComplete="off"
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            تومان
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">
                                        مبلغ فروش قبل از کسر کارمزد
                                    </p>
                                </div>
                            </div>

                            {balanceHint}

                            {summaryBox}
                            {insufficientWarning}

                            <div className="flex justify-end">
                                <Button
                                    classes="py-3 px-8 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                    disabled={submitDisabled}
                                >
                                    <span className="inline-flex items-center justify-center gap-2">
                                        {isProcessing && <FaSpinner className="animate-spin" />}
                                        {isProcessing ? "در حال پردازش..." : "فروش طلا"}
                                    </span>
                                </Button>
                            </div>
                        </form>
                    </TabPanel>
                </Tabs>
            </div>

            {/* Confirmation modal */}
            {confirmOpen && (
                <div
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="trade-confirm-title"
                    onClick={() => { if (!isProcessing) setConfirmOpen(false); }}
                >
                    <div
                        className="w-full max-w-md rounded-2xl bg-white shadow-2xl border border-slate-100 overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                            <h3 id="trade-confirm-title" className="text-lg font-bold text-slate-800">
                                {isBuy ? "تأیید خرید طلا" : "تأیید فروش طلا"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setConfirmOpen(false)}
                                disabled={isProcessing}
                                className="text-slate-400 hover:text-slate-600 transition-colors disabled:opacity-50"
                                aria-label="بستن"
                            >
                                <FaTimes />
                            </button>
                        </div>
                        <div className="px-5 py-4 space-y-3 text-sm">
                            <div className="flex justify-between gap-3">
                                <span className="text-slate-500">مقدار طلا:</span>
                                <span className="font-bold text-slate-800">{formatGoldDisplay(goldAmountNum)}</span>
                            </div>
                            {isBuy && (
                                <div className="flex justify-between gap-3">
                                    <span className="text-slate-500">روش پرداخت:</span>
                                    <span className={`font-bold ${usingGateway ? "text-[#b47d27]" : "text-slate-800"}`}>
                                        {usingGateway ? "درگاه پرداخت آنلاین (زیبال)" : "کیف پول تومانی"}
                                    </span>
                                </div>
                            )}
                            {usingGateway && (
                                <p className="text-xs text-slate-500 leading-6">
                                    مبلغ نهایی بر اساس قیمت لحظه‌ای سرور محاسبه و در درگاه پرداخت نمایش داده می‌شود؛ پس از پرداخت موفق، طلا به کیف پول طلایی شما اضافه می‌شود.
                                </p>
                            )}
                            <div className="flex justify-between gap-3">
                                <span className="text-slate-500">قیمت هر گرم:</span>
                                <span className="font-bold text-slate-800">{faNum(Math.round(price))} تومان</span>
                            </div>
                            <div className="flex justify-between gap-3">
                                <span className="text-slate-500">{isBuy ? "مبلغ طلا:" : "مبلغ فروش:"}</span>
                                <span className="font-bold text-slate-800">{faNum(baseAmount)} تومان</span>
                            </div>
                            {isBuy ? (
                                <>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500">کارمزد (۱٪):</span>
                                        <span className="font-bold text-slate-800">{faNum(buyCommission)} تومان</span>
                                    </div>
                                    <div className="flex justify-between gap-3">
                                        <span className="text-slate-500">هزینه درگاه پرداخت:</span>
                                        <span className="font-bold text-slate-800">{faNum(BUY_GATEWAY_FEE)} تومان</span>
                                    </div>
                                    <div className="flex justify-between gap-3 pt-3 border-t border-slate-100">
                                        <span className="font-bold text-slate-700">مبلغ قابل پرداخت:</span>
                                        <span className="font-bold text-[#b47d27]">{faNum(buyTotal)} تومان</span>
                                    </div>
                                </>
                            ) : (
                                <div className="flex justify-between gap-3 pt-3 border-t border-slate-100">
                                    <span className="font-bold text-slate-700">مبلغ قابل دریافت:</span>
                                    <span className="font-bold text-[#b47d27]">{faNum(sellNet)} تومان</span>
                                </div>
                            )}
                        </div>
                        <div className="flex gap-3 px-5 py-4 bg-slate-50 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setConfirmOpen(false)}
                                disabled={isProcessing}
                                className="flex-1 rounded-lg border border-slate-200 bg-white py-3 font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                            >
                                انصراف
                            </button>
                            <button
                                type="button"
                                onClick={executeTrade}
                                disabled={isProcessing}
                                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#b47d27] py-3 font-bold text-white hover:bg-[#a06c1e] transition-colors disabled:opacity-60"
                            >
                                {isProcessing && <FaSpinner className="animate-spin" />}
                                {isProcessing
                                    ? usingGateway
                                        ? "در حال انتقال به درگاه..."
                                        : "در حال پردازش..."
                                    : isBuy
                                        ? usingGateway
                                            ? "تأیید و پرداخت آنلاین"
                                            : "تأیید و پرداخت از کیف پول"
                                        : "تأیید و فروش"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
