"use client";
import { useEffect, useMemo, useState } from "react";
import {
    FaUsers,
    FaLink,
    FaCoins,
    FaChartLine,
    FaHistory,
    FaInfoCircle,
    FaRegCopy,
    FaSms,
    FaShareAlt,
    FaCheckCircle,
    FaExclamationCircle,
    FaSpinner,
} from "react-icons/fa";
import { IoWalletOutline } from "react-icons/io5";

const formatToman = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "۰";
    return Math.round(num).toLocaleString("fa-IR");
};

const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString("fa-IR");
};

export default function AffiliatePage() {
    const [activeTab, setActiveTab] = useState("overview");
    const [copySuccess, setCopySuccess] = useState(false);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [summary, setSummary] = useState(null);
    const [referrals, setReferrals] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // SMS invite state
    const [smsPhone, setSmsPhone] = useState("");
    const [smsLoading, setSmsLoading] = useState(false);
    const [smsFeedback, setSmsFeedback] = useState(null);
    const [shareFeedback, setShareFeedback] = useState(null);

    useEffect(() => {
        const getCookie = (name) => {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop().split(";").shift();
            return null;
        };
        setToken(getCookie("userToken"));
        const uStr = localStorage.getItem("user");
        if (uStr) {
            try {
                setUser(JSON.parse(uStr));
            } catch {
                /* ignore malformed stored user */
            }
        }
    }, []);

    useEffect(() => {
        const run = async () => {
            if (!token || !user?.id) return;
            setLoading(true);
            setError(null);
            try {
                const headers = { Authorization: `Bearer ${token}` };
                const [sRes, rRes, pRes] = await Promise.all([
                    fetch(`/api/users/${user.id}/affiliate/summary`, { headers }),
                    fetch(`/api/users/${user.id}/affiliate/referrals`, { headers }),
                    fetch(`/api/users/${user.id}/affiliate/payments`, { headers }),
                ]);
                const [s, r, p] = await Promise.all([
                    sRes.json().catch(() => ({})),
                    rRes.json().catch(() => ({})),
                    pRes.json().catch(() => ({})),
                ]);
                if (!sRes.ok) throw new Error(s?.message || s?.error || "خطا در دریافت خلاصه کسب درآمد");
                if (!rRes.ok) throw new Error(r?.message || r?.error || "خطا در دریافت دعوت‌شدگان");
                if (!pRes.ok) throw new Error(p?.message || p?.error || "خطا در دریافت پرداخت‌ها");
                setSummary(s);
                setReferrals(Array.isArray(r) ? r : []);
                setPayments(Array.isArray(p) ? p : []);
            } catch (e) {
                setError(e.message || "خطا در دریافت اطلاعات");
            } finally {
                setLoading(false);
            }
        };
        run();
    }, [token, user?.id]);

    const referralCode = summary?.referralCode || "";
    const origin = typeof window !== "undefined" ? window.location.origin : "https://7zar.com";
    const referralLink = referralCode ? `${origin}/ref/${encodeURIComponent(referralCode)}` : "";

    const shareText = useMemo(() => {
        const inviter = summary?.fullName || [user?.firstName, user?.lastName].filter(Boolean).join(" ") || "کاربر سون زر";
        const senderPhone = summary?.phone || user?.phone || "";
        return `${inviter} شما را به سون زر دعوت کرد. با لینک دعوت ثبت‌نام کنید: ${referralLink} (کد معرف: ${referralCode})${
            senderPhone ? ` - تماس با معرف: ${senderPhone}` : ""
        }`;
    }, [referralCode, referralLink, summary?.fullName, summary?.phone, user?.firstName, user?.lastName, user?.phone]);

    const copyReferralLink = async () => {
        if (!referralLink) return;
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(referralLink);
            } else {
                const textarea = document.createElement("textarea");
                textarea.value = referralLink;
                textarea.style.position = "fixed";
                textarea.style.opacity = "0";
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand("copy");
                document.body.removeChild(textarea);
            }
            setCopySuccess(true);
            setTimeout(() => setCopySuccess(false), 2000);
        } catch {
            setCopySuccess(false);
        }
    };

    const copyShareText = async () => {
        if (!shareText) return;
        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(shareText);
                setShareFeedback({ type: "success", message: "متن دعوت کپی شد؛ می‌توانید آن را در هر پیام‌رسانی ارسال کنید." });
            }
        } catch {
            setShareFeedback({ type: "error", message: "کپی متن دعوت انجام نشد؛ لطفاً لینک را دستی کپی کنید." });
        }
    };

    const shareReferral = async () => {
        if (!referralLink) return;
        setShareFeedback(null);
        try {
            if (typeof navigator !== "undefined" && navigator.share) {
                await navigator.share({
                    title: "دعوت به سون زر",
                    text: shareText,
                    url: referralLink,
                });
                setShareFeedback({ type: "success", message: "دعوت‌نامه با موفقیت به اشتراک گذاشته شد." });
                return;
            }
            await copyShareText();
        } catch (err) {
            // User dismissed the native share sheet; do not show an error for AbortError.
            if (err?.name !== "AbortError") {
                setShareFeedback({ type: "error", message: "اشتراک‌گذاری انجام نشد. لطفاً از دکمه کپی لینک استفاده کنید." });
            }
        }
    };

    const openSmsApp = () => {
        if (!shareText) return;
        const separator = /iPhone|iPad|iPod/i.test(navigator.userAgent || "") ? "&" : "?";
        window.location.href = `sms:${separator}body=${encodeURIComponent(shareText)}`;
    };

    const sendInviteSms = async (e) => {
        e.preventDefault();
        if (!user?.id || !token) {
            setSmsFeedback({ type: "error", message: "ابتدا وارد حساب کاربری خود شوید." });
            return;
        }
        const raw = String(smsPhone || "")
            .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
            .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
            .replace(/[\s-]/g, "");
        let recipient = raw;
        if (recipient.startsWith("+98")) recipient = "0" + recipient.slice(3);
        if (recipient.startsWith("0098")) recipient = "0" + recipient.slice(4);
        if (!/^09\d{9}$/.test(recipient)) {
            setSmsFeedback({ type: "error", message: "شماره موبایل گیرنده باید با 09 شروع شده و ۱۱ رقم باشد." });
            return;
        }
        if ((summary?.phone || user?.phone) && recipient === (summary?.phone || user?.phone)) {
            setSmsFeedback({ type: "error", message: "نمی‌توانید دعوت‌نامه را به شماره خودتان ارسال کنید." });
            return;
        }

        setSmsLoading(true);
        setSmsFeedback(null);
        try {
            const res = await fetch(`/api/users/${user.id}/affiliate/share-sms`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ phoneNumber: recipient }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.message || data?.error || "خطا در ارسال پیامک دعوت");
            }
            setSmsFeedback({
                type: "success",
                message: data?.message || "پیامک دعوت با موفقیت ارسال شد.",
            });
            setSmsPhone("");
        } catch (err) {
            setSmsFeedback({ type: "error", message: err.message || "خطا در ارسال پیامک دعوت" });
        } finally {
            setSmsLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold mb-1">کسب درآمد</h1>
                    <p className="text-slate-500">با دعوت از دوستان خود کسب درآمد کنید</p>
                </div>
                <div className="bg-white border border-slate-100 rounded-xl p-10 flex items-center justify-center gap-3 text-slate-500">
                    <FaSpinner className="animate-spin text-[#b47d27]" />
                    در حال دریافت اطلاعات کسب درآمد...
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-bold mb-1">کسب درآمد</h1>
                    <p className="text-slate-500">با دعوت از دوستان خود کسب درآمد کنید</p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start gap-3 text-red-700">
                    <FaExclamationCircle className="mt-1 shrink-0" />
                    <div>
                        <p className="font-bold mb-1">دریافت اطلاعات ناموفق بود</p>
                        <p className="text-sm">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    const commissionPercent = summary?.commissionRate != null ? summary.commissionRate : 0.5;
    const senderPhone = summary?.phone || user?.phone || "";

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
                    <div className="text-2xl font-bold">{formatToman(summary?.totalEarnings)} تومان</div>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-blue-50 p-2 rounded-lg">
                            <FaCoins className="text-blue-500" />
                        </div>
                        <span className="text-slate-500">درآمد در انتظار پرداخت</span>
                    </div>
                    <div className="text-2xl font-bold">{formatToman(summary?.pendingEarnings)} تومان</div>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-green-50 p-2 rounded-lg">
                            <FaUsers className="text-green-500" />
                        </div>
                        <span className="text-slate-500">تعداد دعوت‌شدگان</span>
                    </div>
                    <div className="text-2xl font-bold">{Number(summary?.referrals || 0).toLocaleString("fa-IR")} نفر</div>
                </div>

                <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-purple-50 p-2 rounded-lg">
                            <FaChartLine className="text-purple-500" />
                        </div>
                        <span className="text-slate-500">نرخ کمیسیون</span>
                    </div>
                    <div className="text-2xl font-bold">{Number(commissionPercent).toLocaleString("fa-IR")}%</div>
                </div>
            </div>

            {/* Referral link & sharing */}
            <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] rounded-xl p-6 text-white">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <FaLink />
                    لینک دعوت شما
                </h2>
                <p className="mb-4 text-white/90">
                    با استفاده از لینک یا کد دعوت زیر دوستان خود را دعوت کنید؛ کد معرف هنگام ثبت‌نام به‌صورت خودکار برای آن‌ها ثبت می‌شود.
                </p>

                <div className="bg-white/10 p-3 rounded-lg flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                    <div className="flex-1 text-white/95 font-mono text-sm break-all" dir="ltr">
                        {referralLink || "-"}
                    </div>
                    <button
                        type="button"
                        className="bg-white text-[#b47d27] px-3 py-2 rounded-lg flex items-center justify-center gap-1 font-bold hover:bg-white/90 transition-all shrink-0"
                        onClick={copyReferralLink}
                        disabled={!referralLink}
                    >
                        <FaRegCopy />
                        {copySuccess ? "کپی شد!" : "کپی لینک"}
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                    <div className="bg-white/10 p-3 rounded-lg">
                        <p className="text-white/80 mb-1 text-sm">کد دعوت شما</p>
                        <p className="font-bold font-mono text-lg" dir="ltr">{referralCode || "-"}</p>
                    </div>
                    <div className="bg-white/10 p-3 rounded-lg">
                        <p className="text-white/80 mb-1 text-sm">کاربران فعال</p>
                        <p className="font-bold">
                            {Number(summary?.activeReferrals || 0).toLocaleString("fa-IR")} از{" "}
                            {Number(summary?.referrals || 0).toLocaleString("fa-IR")} نفر
                        </p>
                    </div>
                    <div className="bg-white/10 p-3 rounded-lg">
                        <p className="text-white/80 mb-1 text-sm">شماره تماس معرف</p>
                        <p className="font-bold" dir="ltr">{senderPhone || "-"}</p>
                    </div>
                </div>

                {/* Sharing tools */}
                <div className="bg-white/10 rounded-lg p-4 space-y-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <button
                            type="button"
                            onClick={shareReferral}
                            disabled={!referralLink}
                            className="flex-1 bg-white text-[#b47d27] rounded-lg py-3 px-4 flex items-center justify-center gap-2 font-bold hover:bg-white/90 transition-all disabled:opacity-60"
                        >
                            <FaShareAlt />
                            اشتراک‌گذاری لینک دعوت
                        </button>
                        <button
                            type="button"
                            onClick={openSmsApp}
                            disabled={!shareText}
                            className="flex-1 bg-white/15 border border-white/30 text-white rounded-lg py-3 px-4 flex items-center justify-center gap-2 font-bold hover:bg-white/20 transition-all disabled:opacity-60"
                        >
                            <FaSms />
                            ارسال با اپلیکیشن پیامک گوشی
                        </button>
                    </div>

                    {shareFeedback && (
                        <div
                            className={`rounded-lg p-3 text-sm flex items-center gap-2 ${
                                shareFeedback.type === "success" ? "bg-green-500/20 text-green-50" : "bg-red-500/20 text-red-50"
                            }`}
                        >
                            {shareFeedback.type === "success" ? <FaCheckCircle /> : <FaExclamationCircle />}
                            {shareFeedback.message}
                        </div>
                    )}

                    <div className="border-t border-white/20 pt-4">
                        <p className="font-bold mb-2 flex items-center gap-2">
                            <FaSms />
                            ارسال پیامک دعوت از طرف {senderPhone || "حساب کاربری شما"}
                        </p>
                        <p className="text-white/80 text-xs mb-3 leading-6">
                            شماره موبایل دوست خود را وارد کنید تا پیامک دعوت همراه با لینک و کد معرف شما از طریق سامانه پیامکی سون زر به نام شما ارسال شود.
                        </p>
                        <form onSubmit={sendInviteSms} className="flex flex-col sm:flex-row gap-3">
                            <input
                                type="tel"
                                inputMode="numeric"
                                placeholder="شماره موبایل دوست شما (مثلاً 09123456789)"
                                value={smsPhone}
                                onChange={(e) => setSmsPhone(e.target.value)}
                                className="flex-1 rounded-lg px-4 py-3 text-slate-800 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/60"
                                aria-label="شماره موبایل گیرنده پیامک دعوت"
                                dir="ltr"
                            />
                            <button
                                type="submit"
                                disabled={smsLoading}
                                className="bg-[#8a5f1c] text-white rounded-lg py-3 px-5 font-bold flex items-center justify-center gap-2 hover:bg-[#744f15] transition-all disabled:opacity-60"
                            >
                                {smsLoading ? <FaSpinner className="animate-spin" /> : <FaSms />}
                                {smsLoading ? "در حال ارسال..." : "ارسال پیامک دعوت"}
                            </button>
                        </form>
                        {smsFeedback && (
                            <div
                                className={`mt-3 rounded-lg p-3 text-sm flex items-center gap-2 ${
                                    smsFeedback.type === "success" ? "bg-green-500/20 text-green-50" : "bg-red-500/20 text-red-50"
                                }`}
                            >
                                {smsFeedback.type === "success" ? <FaCheckCircle /> : <FaExclamationCircle />}
                                {smsFeedback.message}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Affiliate tabs */}
            <div className="flex border-b overflow-x-auto">
                <button
                    type="button"
                    className={`pb-2 px-4 text-lg font-bold whitespace-nowrap ${
                        activeTab === "overview" ? "border-b-2 border-[#b47d27] text-[#b47d27]" : "text-slate-400"
                    }`}
                    onClick={() => setActiveTab("overview")}
                >
                    نمای کلی
                </button>
                <button
                    type="button"
                    className={`pb-2 px-4 text-lg font-bold whitespace-nowrap ${
                        activeTab === "referrals" ? "border-b-2 border-[#b47d27] text-[#b47d27]" : "text-slate-400"
                    }`}
                    onClick={() => setActiveTab("referrals")}
                >
                    دعوت‌شدگان
                </button>
                <button
                    type="button"
                    className={`pb-2 px-4 text-lg font-bold whitespace-nowrap ${
                        activeTab === "payments" ? "border-b-2 border-[#b47d27] text-[#b47d27]" : "text-slate-400"
                    }`}
                    onClick={() => setActiveTab("payments")}
                >
                    تاریخچه پرداخت‌ها
                </button>
            </div>

            {/* Overview tab */}
            {activeTab === "overview" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <FaChartLine className="text-slate-400" />
                                خلاصه عملکرد شما
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="bg-slate-50 p-4 rounded-lg">
                                    <p className="text-slate-500 text-sm mb-1">دعوت‌شدگان فعال</p>
                                    <p className="font-bold text-lg">
                                        {Number(summary?.activeReferrals || 0).toLocaleString("fa-IR")} نفر
                                    </p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-lg">
                                    <p className="text-slate-500 text-sm mb-1">کل درآمد کمیسیون</p>
                                    <p className="font-bold text-lg">{formatToman(summary?.totalEarnings)} تومان</p>
                                </div>
                                <div className="bg-slate-50 p-4 rounded-lg">
                                    <p className="text-slate-500 text-sm mb-1">کمیسیون هر خرید</p>
                                    <p className="font-bold text-lg">{Number(commissionPercent).toLocaleString("fa-IR")}%</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <FaUsers className="text-slate-400" />
                                آخرین دعوت‌شدگان
                            </h2>
                            {referrals.length === 0 ? (
                                <p className="text-slate-500 text-sm py-6 text-center">
                                    هنوز کسی با کد یا لینک دعوت شما ثبت‌نام نکرده است.
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b">
                                                <th className="py-3 text-right font-medium text-slate-500">کاربر</th>
                                                <th className="py-3 text-right font-medium text-slate-500">نحوه معرفی</th>
                                                <th className="py-3 text-right font-medium text-slate-500">تاریخ ثبت‌نام</th>
                                                <th className="py-3 text-right font-medium text-slate-500">وضعیت</th>
                                                <th className="py-3 text-right font-medium text-slate-500">درآمد شما</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {referrals.slice(0, 5).map((referral) => (
                                                <tr key={referral.id} className="border-b last:border-0">
                                                    <td className="py-3">{referral.user}</td>
                                                    <td className="py-3 text-slate-500">{referral.referralTypeLabel || "کد دعوت"}</td>
                                                    <td className="py-3 text-slate-500">{formatDate(referral.createdAt)}</td>
                                                    <td className="py-3">
                                                        <span
                                                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                                                referral.status === "active"
                                                                    ? "bg-green-50 text-green-600"
                                                                    : "bg-slate-100 text-slate-600"
                                                            }`}
                                                        >
                                                            {referral.status === "active" ? "فعال" : "غیرفعال"}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 font-medium">{formatToman(referral.earnings)} تومان</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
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
                                        ۱
                                    </div>
                                    <div>
                                        <p className="font-bold mb-1">دعوت از دوستان</p>
                                        <p className="text-slate-600 text-sm">
                                            لینک یا کد دعوت خود را با دوستان و آشنایان به اشتراک بگذارید یا برای آن‌ها پیامک دعوت ارسال کنید.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] flex-shrink-0">
                                        ۲
                                    </div>
                                    <div>
                                        <p className="font-bold mb-1">ثبت‌نام با کد یا لینک دعوت</p>
                                        <p className="text-slate-600 text-sm">
                                            دوستان شما از طریق لینک دعوت یا با وارد کردن کد دعوت / کد ملی شما در ثبت‌نام، به شما منسوب می‌شوند.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] flex-shrink-0">
                                        ۳
                                    </div>
                                    <div>
                                        <p className="font-bold mb-1">دریافت کمیسیون</p>
                                        <p className="text-slate-600 text-sm">
                                            شما {Number(commissionPercent).toLocaleString("fa-IR")}% از هر خرید طلای دوستان خود را به عنوان کمیسیون دریافت می‌کنید.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-[#b47d27]/10 rounded-full flex items-center justify-center text-[#b47d27] flex-shrink-0">
                                        ۴
                                    </div>
                                    <div>
                                        <p className="font-bold mb-1">واریز به کیف پول</p>
                                        <p className="text-slate-600 text-sm">
                                            کمیسیون هر خرید پس از تایید پرداخت، به صورت خودکار به کیف پول تومانی شما واریز می‌شود.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Referrals tab */}
            {activeTab === "referrals" && (
                <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <FaUsers className="text-slate-400" />
                        لیست دعوت‌شدگان
                    </h2>

                    {referrals.length === 0 ? (
                        <p className="text-slate-500 text-sm py-8 text-center">
                            هنوز دعوت‌شده‌ای ندارید. با ارسال لینک دعوت یا پیامک، دوستان خود را دعوت کنید.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-3 text-right font-medium text-slate-500">کاربر</th>
                                        <th className="py-3 text-right font-medium text-slate-500">نحوه معرفی</th>
                                        <th className="py-3 text-right font-medium text-slate-500">تاریخ ثبت‌نام</th>
                                        <th className="py-3 text-right font-medium text-slate-500">وضعیت</th>
                                        <th className="py-3 text-right font-medium text-slate-500">درآمد شما</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {referrals.map((referral) => (
                                        <tr key={referral.id} className="border-b last:border-0">
                                            <td className="py-3">{referral.user}</td>
                                            <td className="py-3 text-slate-500">{referral.referralTypeLabel || "کد دعوت"}</td>
                                            <td className="py-3 text-slate-500">{formatDate(referral.createdAt)}</td>
                                            <td className="py-3">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                                        referral.status === "active"
                                                            ? "bg-green-50 text-green-600"
                                                            : "bg-slate-100 text-slate-600"
                                                    }`}
                                                >
                                                    {referral.status === "active" ? "فعال" : "غیرفعال"}
                                                </span>
                                            </td>
                                            <td className="py-3 font-medium">{formatToman(referral.earnings)} تومان</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Payments tab */}
            {activeTab === "payments" && (
                <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <FaHistory className="text-slate-400" />
                        تاریخچه پرداخت‌ها
                    </h2>

                    {payments.length === 0 ? (
                        <p className="text-slate-500 text-sm py-8 text-center">
                            هنوز کمیسیونی به حساب شما پرداخت نشده است.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b">
                                        <th className="py-3 text-right font-medium text-slate-500">تاریخ</th>
                                        <th className="py-3 text-right font-medium text-slate-500">مبلغ</th>
                                        <th className="py-3 text-right font-medium text-slate-500">شرح</th>
                                        <th className="py-3 text-right font-medium text-slate-500">وضعیت</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.map((payment) => (
                                        <tr key={payment.id} className="border-b last:border-0">
                                            <td className="py-3 text-slate-500">{formatDate(payment.createdAt)}</td>
                                            <td className="py-3 font-medium">{formatToman(payment.amount)} تومان</td>
                                            <td className="py-3 text-slate-500">{payment.description || "-"}</td>
                                            <td className="py-3">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                                        payment.status === "completed"
                                                            ? "bg-green-50 text-green-600"
                                                            : "bg-amber-50 text-amber-600"
                                                    }`}
                                                >
                                                    {payment.status === "completed" ? "پرداخت شده" : "در انتظار پرداخت"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <div className="mt-6 p-4 bg-slate-50 rounded-lg">
                        <div className="flex flex-wrap justify-between items-center gap-3">
                            <div>
                                <p className="text-slate-500 text-sm">جمع درآمد در انتظار پرداخت</p>
                                <p className="text-xl font-bold">{formatToman(summary?.pendingEarnings)} تومان</p>
                            </div>
                            <div className="text-xs text-slate-500 max-w-md leading-6">
                                کمیسیون هر خرید موفق پس از تایید پرداخت به صورت خودکار به کیف پول تومانی شما اضافه می‌شود.
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
