"use client";
import Input from "@/components/elements/form/input/input";
import { useEffect, useRef, useState, useId, cloneElement } from "react";
import { useRouter } from "next/navigation";
import { toFaDigits } from "@/lib/format";
import toast from "react-hot-toast";
import { FaLock, FaPhoneAlt, FaUserAlt, FaCheck, FaSpinner } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
// Fix icon issue by importing directly
import { IconContext } from "react-icons";

const AuthField = ({ label, icon, hint, children }) => {
    const id = useId();
    return (
        <div className="sz-auth-field">
            <label className="sz-auth-label" htmlFor={id}>{label}</label>
            <div className="sz-auth-input-wrap">
                {icon ? <span className="sz-auth-ic" aria-hidden="true">{icon}</span> : null}
                {cloneElement(children, { id })}
            </div>
            {hint ? <div className="sz-auth-hint">{hint}</div> : null}
        </div>
    );
};

const AuthSubmit = ({
    loading,
    loadingText = "لطفاً صبر کنید...",
    children,
    disabled,
    type = "submit",
    onClick,
}) => (
    <button
        type={type}
        className="sz-auth-submit"
        disabled={loading || disabled}
        onClick={onClick}
    >
        {loading ? (
            <>
                <FaSpinner className="animate-spin" />
                {loadingText}
            </>
        ) : children}
    </button>
);

const LoginForm = () => {
    // Set global icon context for all icons in this component
    const iconStyle = { color: 'var(--gold)', size: '1em' };
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('login');
    const [step, setStep] = useState(1);
    const [phoneNumber, setPhoneNumber] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginCode, setLoginCode] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [nationalCode, setNationalCode] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [expiredNotice, setExpiredNotice] = useState(false);
    const [countdown, setCountdown] = useState(0);
    // countdown effect (ticks every second)
    useEffect(() => {
        if (countdown <= 0) return;
        const id = setInterval(() => setCountdown((s) => (s > 0 ? s - 1 : 0)), 1000);
        return () => clearInterval(id);
    }, [countdown]);

    const formatCountdown = (s) => {
        const m = Math.floor((s || 0) / 60);
        const sec = (s % 60).toString().padStart(2, '0');
        return `${m}:${sec}`;
    };

    const [resendLoading, setResendLoading] = useState(false);

    const handleResendCode = async () => {
        if (countdown > 0 || resendLoading) return;
        const normalized = normalizeIranPhone(phoneNumber);
        if (!isValidIranMobile(normalized)) { toast.error('شماره موبایل معتبر نیست'); return; }
        const url = activeTab === 'login' ? '/api/auth/login/send-code' : '/api/auth/register/send-code';
        setResendLoading(true);
        try {
            const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized }) });
            const data = await res.json();
            if (res.ok && data.success) {
                setCountdown(Number(data.countdown || 120));
                toast.success(data.message || 'کد تایید ارسال شد');
            } else {
                toast.error(data.message || 'خطا در ارسال کد');
            }
        } catch {
            toast.error('خطا در ارتباط با سرور');
        } finally {
            setResendLoading(false);
        }
    };
    const [forgotStep, setForgotStep] = useState(0); // 0: off, 1: phone, 2: code, 3: new password
    const [signupCode, setSignupCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [repeatPassword, setRepeatPassword] = useState('');
    const [referralCode, setReferralCode] = useState('');
    const [referralStatus, setReferralStatus] = useState(null);
    const [referralChecking, setReferralChecking] = useState(false);
    const [forgotCode, setForgotCode] = useState('');
    const [forgotNewPassword, setForgotNewPassword] = useState('');
    const [forgotRepeatPassword, setForgotRepeatPassword] = useState('');

    const toEnglishDigits = (s) => String(s || '')
        .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
        .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));

    const normalizeReferralInput = (raw) => {
        let value = toEnglishDigits(raw).trim().replace(/[\s\u200c\u200f-]/g, '');
        if (value.startsWith('+98')) value = '0' + value.slice(3);
        if (value.startsWith('0098')) value = '0' + value.slice(4);
        return /^\d{10}$/.test(value) ? value : value.toUpperCase();
    };

    const persistReferralCode = (code) => {
        if (!code || typeof window === 'undefined') return;
        localStorage.setItem('referralCode', code);
        const secure = window.location.protocol === 'https:' ? '; secure' : '';
        document.cookie = `referralCode=${encodeURIComponent(code)}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax${secure}`;
    };

    const clearReferralCode = () => {
        setReferralCode('');
        setReferralStatus(null);
        if (typeof window === 'undefined') return;
        localStorage.removeItem('referralCode');
        document.cookie = 'referralCode=; path=/; max-age=0; samesite=lax';
    };

    // Auto-detect referral code from URL (/login?ref=CODE) or stored cookie from /ref/CODE.
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams(window.location.search);
        const urlRef = params.get('ref') || '';
        const cookieValue = document.cookie
            .split('; ')
            .find((row) => row.startsWith('referralCode='))
            ?.split('=')[1];
        const storedRef = localStorage.getItem('referralCode') || '';
        let detected = '';
        try {
            detected = decodeURIComponent(urlRef || cookieValue || storedRef || '');
        } catch {
            detected = urlRef || cookieValue || storedRef || '';
        }
        detected = normalizeReferralInput(detected).replace(/[^A-Za-z0-9]/g, '').slice(0, 20);
        if (detected) {
            setReferralCode(detected);
            persistReferralCode(detected);
        }
        if (urlRef || params.get('signup') === '1' || params.get('tab') === 'signup') {
            setActiveTab('signup');
            setStep(1);
            setSuccess('');
            setError('');
        }
        if (params.get('expired') === '1') {
            setExpiredNotice(true);
        }
    }, []);

    const handleReferralChange = (e) => {
        const raw = e.target.value;
        setReferralCode(raw);
        setReferralStatus(null);
        const normalized = normalizeReferralInput(raw).replace(/[^A-Za-z0-9]/g, '');
        if (!normalized) {
            if (typeof window !== "undefined") {
                localStorage.removeItem("referralCode");
                document.cookie = "referralCode=; path=/; max-age=0; samesite=lax";
            }
            return;
        }
        // Persist only complete invite codes / national IDs / legacy phones
        if (/^\d{10}$/.test(normalized) || /^\d{11}$/.test(normalized) || /^[A-Z0-9]{4,20}$/.test(normalized)) {
            persistReferralCode(normalized);
        }
    };

    const checkReferralCode = async () => {
        const normalized = normalizeReferralInput(referralCode).replace(/[^A-Za-z0-9]/g, '');
        if (!normalized) { setReferralStatus(null); return; }
        setReferralChecking(true);
        try {
            const isNationalId = /^\d{10}$/.test(normalized);
            const res = await fetch('/api/auth/referral/resolve', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(isNationalId ? { nationalId: normalized } : { code: normalized }),
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.valid) {
                setReferralStatus({ valid: true, message: `کد معرف تایید شد: ${data.referrerName}` });
            } else {
                setReferralStatus({ valid: false, message: data.message || 'کد معرف نامعتبر است' });
            }
        } catch {
            setReferralStatus(null);
        } finally {
            setReferralChecking(false);
        }
    };

    const normalizeIranPhone = (input) => {
        if (!input) return '';
        // convert Persian/Arabic digits
        const toEnglishDigits = (s) => s.replace(/[\u06F0-\u06F9\u0660-\u0669]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩'.indexOf(d) % 10));
        let n = toEnglishDigits(input).replace(/[^0-9+]/g, '');
        // remove leading +98 or 0098 and make 09XXXXXXXXX
        if (n.startsWith('+98')) n = '0' + n.slice(3);
        if (n.startsWith('0098')) n = '0' + n.slice(4);
        return n;
    };

    const isValidIranMobile = (n) => /^09\d{9}$/.test(n);

    const handlePhoneChange = (e) => {
        const raw = e.target.value;
        const normalized = normalizeIranPhone(raw);
        setPhoneNumber(normalized);
        if (!normalized) {
            setPhoneError('');
        } else if (!isValidIranMobile(normalized)) {
            setPhoneError('شماره موبایل باید با 09 و 11 رقم باشد');
        } else {
            setPhoneError('');
        }
    };

    const submitLock = useRef(false);
    const actionLock = useRef(false);

    const saveSessionAndRedirect = (data) => {
        if (!data?.accessToken) return;
        const fallbackMaxAge = 30 * 24 * 60 * 60;
        const serverMaxAge = Number(data.expiresIn);
        const maxAge = Number.isFinite(serverMaxAge) && serverMaxAge > 0
            ? Math.floor(serverMaxAge)
            : fallbackMaxAge;
        const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; secure' : '';
        document.cookie = `userToken=${data.accessToken}; path=/; max-age=${maxAge}; samesite=lax${secure}`;
        if (data.user) {
            localStorage.setItem('user', JSON.stringify(data.user));
        }
        try {
            window.dispatchEvent(new Event('sz-auth'));
        } catch {}
        const requestedNext = typeof window !== 'undefined'
            ? new URLSearchParams(window.location.search).get('next')
            : null;
        const target = requestedNext && requestedNext.startsWith('/user') ? requestedNext : '/user';
        router.replace(target);
    };

    const runOnce = async (fn) => {
        if (actionLock.current) return;
        actionLock.current = true;
        setIsLoading(true);
        try { await fn(); } finally { setIsLoading(false); actionLock.current = false; }
    };

    // Handlers: LOGIN
    const onLoginPhone = () => runOnce(async () => {
        const normalized = normalizeIranPhone(phoneNumber);
        if (!isValidIranMobile(normalized)) { toast.error('شماره موبایل معتبر نیست'); return; }
        const res = await fetch('/api/auth/check-phone', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized }) });
        const data = await res.json();
        if (res.ok && data.exists) { setStep(2); setSuccess(''); toast.success('شماره تأیید شد؛ رمز عبور را وارد کنید'); }
        else { toast.error('این شماره ثبت نشده است. لطفاً ثبت‌نام کنید.'); setActiveTab('signup'); setStep(1); }
    });

    const onLoginPassword = () => runOnce(async () => {
        const normalized = normalizeIranPhone(phoneNumber);
        const res = await fetch('/api/auth/verify-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized, password: loginPassword }) });
        const data = await res.json();
        if (data.success) {
            if (data.requiresVerification) { setStep(3); setCountdown(data.countdown || 120); setSuccess(data.message || ''); }
            else { saveSessionAndRedirect(data); setSuccess('ورود با موفقیت انجام شد'); toast.success('ورود با موفقیت انجام شد'); }
        } else { toast.error(data.message || 'رمز عبور اشتباه است'); setError(data.message || 'رمز عبور اشتباه است'); }
    });

    const onLoginVerifyCode = () => runOnce(async () => {
        const normalized = normalizeIranPhone(phoneNumber);
        const res = await fetch('/api/auth/login/verify-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized, code: loginCode }) });
        const data = await res.json();
        if (res.ok && data.success) {
            // اگر توکن برگشت یعنی ورود کامل شد
            if (data.accessToken) {
                saveSessionAndRedirect(data);
                setSuccess('ورود با موفقیت انجام شد');
                toast.success('ورود با موفقیت انجام شد');
            } else {
                setStep(2);
                setSuccess(data.message || '');
                toast.success(data.message || 'کد تأیید شد');
            }
        }
        else { toast.error(data.message || 'کد تایید نامعتبر است'); setError(data.message || 'کد تایید نامعتبر است'); }
    });

    // Handlers: SIGNUP
    const onSignupSendCode = () => runOnce(async () => {
        const normalized = normalizeIranPhone(phoneNumber);
        if (!isValidIranMobile(normalized)) { toast.error('شماره موبایل معتبر نیست'); return; }
        const chk = await fetch('/api/auth/check-phone', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized }) });
        const chkData = await chk.json();
        if (chk.ok && chkData.exists) { toast.error('این شماره قبلاً ثبت شده است. به تب ورود منتقل شدید.'); setActiveTab('login'); setStep(1); return; }
        const res = await fetch('/api/auth/register/send-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized }) });
        const data = await res.json();
        if (res.ok && data.success) { setStep(2); setCountdown(data.countdown || 120); toast.success(data.message || 'کد ارسال شد'); }
        else { toast.error(data.message || 'خطا در ارسال کد'); }
    });

    const onSignupVerify = () => runOnce(async () => {
        const normalized = normalizeIranPhone(phoneNumber);
        const v = await fetch('/api/auth/register/verify-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized, code: signupCode }) });
        const vData = await v.json();
        if (v.ok && vData.success) { setStep(3); toast.success('کد تأیید شد'); }
        else { toast.error(vData.message || 'کد تایید نامعتبر است'); }
    });

    const onSignupComplete = () => runOnce(async () => {
        if (!firstName || !lastName) { toast.error('نام و نام خانوادگی را کامل وارد کنید'); return; }
        if (!newPassword || newPassword.length < 8) { toast.error('رمز عبور حداقل 8 کاراکتر'); return; }
        if (newPassword !== repeatPassword) { toast.error('تکرار رمز عبور مطابقت ندارد'); return; }
        const normalized = normalizeIranPhone(phoneNumber);
        // اعتبارسنجی کد ملی در فرانت: اگر وارد شده ولی 10 رقمی نیست، ارسال نکن
        const nationalCodeValid = !nationalCode || /^\d{10}$/.test(nationalCode);
        if (!nationalCodeValid) { toast.error('کد ملی باید 10 رقم باشد'); return; }
        const cleanedReferral = normalizeReferralInput(referralCode).replace(/[^A-Za-z0-9]/g, '');
        const payload = {
            phoneNumber: normalized,
            password: newPassword,
            firstName,
            lastName,
            ...(nationalCode ? { nationalId: nationalCode } : {}),
            ...(cleanedReferral
                ? /^\d{10}$/.test(cleanedReferral)
                    ? { referrerNationalId: cleanedReferral }
                    : { referralCode: cleanedReferral }
                : {}),
        };
        const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        if (res.ok && data.success) {
            toast.success('ثبت‌نام انجام شد');
            clearReferralCode();
            setActiveTab('login');
            setStep(1);
        }
        else { toast.error(data.message || 'خطا در ثبت‌نام'); }
    });

    // Handlers: FORGOT PASSWORD
    const onForgotInitiate = () => runOnce(async () => {
        const normalized = normalizeIranPhone(phoneNumber);
        if (!isValidIranMobile(normalized)) { toast.error('شماره موبایل معتبر نیست'); return; }
        const res = await fetch('/api/auth/password-reset/initiate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized }) });
        const data = await res.json();
        if (res.ok && data.success) { setForgotStep(2); setCountdown(Number(data.countdown || 120)); setSuccess(data.message || ''); toast.success(data.message || 'کد ارسال شد'); }
        else { toast.error(data.message || 'خطا در ارسال کد'); }
    });

    const onForgotVerify = () => runOnce(async () => {
        const normalized = normalizeIranPhone(phoneNumber);
        const res = await fetch('/api/auth/password-reset/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized, code: forgotCode }) });
        const data = await res.json();
        if (res.ok && data.success) { setForgotStep(3); setSuccess('کد تایید شد. رمز جدید را وارد کنید'); toast.success('کد تأیید شد. رمز جدید را وارد کنید'); }
        else { toast.error(data.message || 'کد تایید نامعتبر یا منقضی شده است'); }
    });

    const onForgotComplete = () => runOnce(async () => {
        const normalized = normalizeIranPhone(phoneNumber);
        if (!forgotNewPassword || forgotNewPassword.length < 8) { toast.error('رمز عبور حداقل 8 کاراکتر'); return; }
        if (forgotNewPassword !== forgotRepeatPassword) { toast.error('تکرار رمز عبور مطابقت ندارد'); return; }
        const res = await fetch('/api/auth/password-reset/complete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized, code: forgotCode, newPassword: forgotNewPassword }) });
        const data = await res.json();
        if (res.ok && data.success) { toast.success('رمز عبور با موفقیت تغییر کرد'); setForgotStep(0); setStep(2); setLoginPassword(''); }
        else { toast.error(data.message || 'خطا در تغییر رمز عبور'); }
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitLock.current) return;
        submitLock.current = true;
        setIsLoading(true);
        setExpiredNotice(false);
        setError("");
        setSuccess("");
        
        try {
        if (activeTab === 'login') {
            // Forgot password actions are handled exclusively by their buttons (onForgotInitiate/Verify/Complete)
            if (forgotStep > 0) { return; }
            if (step === 1) {
                    const normalized = normalizeIranPhone(phoneNumber);
                    if (!isValidIranMobile(normalized)) {
                        toast.error('شماره موبایل معتبر نیست');
                        return;
                    }
                    // Check phone exists, then ask for password
                    const res = await fetch('/api/auth/check-phone', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ phoneNumber: normalized }),
                    });
                    const data = await res.json();
                    if (res.ok && data.exists) {
                        setStep(2);
                        setSuccess('');
                    } else {
                        toast.error('این شماره ثبت نشده است. لطفاً ثبت‌نام کنید.');
                        setActiveTab('signup');
                        setStep(1);
                    }
                } else if (step === 2) {
                    const normalized = normalizeIranPhone(phoneNumber);
                    const res = await fetch('/api/auth/verify-password', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ phoneNumber: normalized, password: loginPassword }),
                    });
                    const data = await res.json();
                    if (data.success) {
                        if (data.requiresVerification) {
                            // در سناریوی فعلی ورود با رمز است؛ اگر سمت سرور هنوز 2FA فعال بود، مرحله کد را نشان می‌دهیم
                            setStep(3);
                            setCountdown(data.countdown || 120);
                            setSuccess(data.message || '');
                        } else {
                            saveSessionAndRedirect(data);
                            setSuccess('ورود با موفقیت انجام شد');
                            toast.success('ورود با موفقیت انجام شد');
                        }
                    } else {
                        toast.error(data.message || 'رمز عبور اشتباه است');
                        setError(data.message || 'رمز عبور اشتباه است');
                    }
                } else if (step === 3) {
                    const normalized = normalizeIranPhone(phoneNumber);
                    const res = await fetch('/api/auth/login/verify-code', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ phoneNumber: normalized, code: loginCode }),
                    });
                    const data = await res.json();
                    if (res.ok && data.success) {
                        // code ok -> ask password
                setStep(2);
                        setSuccess(data.message || '');
            } else {
                        toast.error(data.message || 'کد تایید نامعتبر است');
                        setError(data.message || 'کد تایید نامعتبر است');
                    }
            }
        } else {
                // Signup flow
            if (step === 1) {
                    const normalized = normalizeIranPhone(phoneNumber);
                    if (!isValidIranMobile(normalized)) { toast.error('شماره موبایل معتبر نیست'); return; }
                    // check phone exists
                    const res = await fetch('/api/auth/check-phone', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized })
                    });
                    const data = await res.json();
                    if (res.ok && data.exists) {
                        toast.error('این شماره قبلاً ثبت شده است. به تب ورود منتقل شدید.');
                        setActiveTab('login');
                        setStep(1);
                        return;
                    }
                    // send registration code (dedicated)
                    const send = await fetch('/api/auth/register/send-code', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized })
                    });
                    const sendData = await send.json();
                    if (send.ok && sendData.success) {
                setStep(2);
                        setCountdown(sendData.countdown || 120);
                    } else {
                        toast.error(sendData.message || 'خطا در ارسال کد');
                    }
            } else if (step === 2) {
                    const normalized = normalizeIranPhone(phoneNumber);
                    const v = await fetch('/api/auth/register/verify-code', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phoneNumber: normalized, code: signupCode })
                    });
                    const vData = await v.json();
                    if (v.ok && vData.success) {
                setStep(3);
            } else {
                        toast.error(vData.message || 'کد تایید نامعتبر است');
                    }
                } else {
                    // complete signup by calling server register
                    if (!firstName || !lastName) { toast.error('نام و نام خانوادگی را کامل وارد کنید'); return; }
                    if (!newPassword || newPassword.length < 8) { toast.error('رمز عبور حداقل 8 کاراکتر'); return; }
                    if (newPassword !== repeatPassword) { toast.error('تکرار رمز عبور مطابقت ندارد'); return; }
                    const normalized = normalizeIranPhone(phoneNumber);
                    const normalizedNationalCode = toEnglishDigits(nationalCode).replace(/[^0-9]/g, '');
                    if (nationalCode && !/^\d{10}$/.test(normalizedNationalCode)) { toast.error('کد ملی باید 10 رقم باشد'); return; }
                    const cleanedReferral = normalizeReferralInput(referralCode).replace(/[^A-Za-z0-9]/g, '');
                    if (cleanedReferral && !/^\d{10}$/.test(cleanedReferral) && !/^\d{11}$/.test(cleanedReferral) && !/^[A-Z0-9]{4,20}$/.test(cleanedReferral)) {
                        toast.error('کد معرف نامعتبر است؛ کد دعوت یا کد ملی ۱۰ رقمی را وارد کنید');
                        setReferralStatus({ valid: false, message: 'کد معرف نامعتبر است؛ کد دعوت یا کد ملی ۱۰ رقمی را وارد کنید' });
                        return;
                    }
                    const payload = {
                        phoneNumber: normalized,
                        password: newPassword,
                        firstName,
                        lastName,
                        ...(normalizedNationalCode ? { nationalId: normalizedNationalCode } : {}),
                        ...(cleanedReferral
                            ? /^\d{10}$/.test(cleanedReferral)
                                ? { referrerNationalId: cleanedReferral }
                                : { referralCode: cleanedReferral }
                            : {}),
                    };
                    const res = await fetch('/api/auth/register', {
                        method: 'POST', headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    const data = await res.json();
                    if (res.ok && data.success) {
                        toast.success(data.referralApplied ? 'ثبت‌نام انجام شد و کد معرف شما ثبت شد.' : 'ثبت‌نام انجام شد.');
                        clearReferralCode();
                        setActiveTab('login');
                        setStep(1);
                        setSuccess('حساب کاربری ایجاد شد؛ اکنون می‌توانید وارد شوید.');
                    } else {
                        toast.error(data.message || 'خطا در ثبت‌نام');
                        setError(data.message || 'خطا در ثبت‌نام');
                    }
                }
            }
        } catch (err) {
            toast.error('خطا در ارتباط با سرور');
            setError('خطا در ارتباط با سرور');
        } finally {
            setIsLoading(false);
            submitLock.current = false;
        }
    };

    const renderForgotFlow = () => {
        if (forgotStep === 1) {
            return (
                <div className="sz-auth-form">
                    <p className="sz-auth-note">شماره موبایل خود را برای بازیابی رمز وارد کنید.</p>
                    <AuthField label="شماره موبایل" icon={<FaPhoneAlt />}>
                        <Input
                            size="lg"
                            placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                            inputMode="tel"
                            autoComplete="tel"
                            value={phoneNumber}
                            onChange={handlePhoneChange}
                        />
                    </AuthField>
                    {phoneError && <div className="sz-auth-hint is-error">{phoneError}</div>}
                    <AuthSubmit
                        type="button"
                        loading={isLoading}
                        loadingText="در حال ارسال..."
                        onClick={onForgotInitiate}
                    >
                        ارسال کد بازیابی
                    </AuthSubmit>
                    <div className="sz-auth-row sz-auth-row-center">
                        <button
                            type="button"
                            className="sz-auth-link"
                            onClick={() => { setForgotStep(0); setError(""); setSuccess(""); }}
                        >
                            بازگشت به ورود
                        </button>
                    </div>
                </div>
            );
        }

        if (forgotStep === 2) {
            return (
                <div className="sz-auth-form">
                    <p className="sz-auth-note">کد بازیابی به شماره {toFaDigits(phoneNumber)} ارسال شد.</p>
                    <AuthField label="کد تایید" icon={<FaLock />}>
                        <Input
                            size="lg"
                            placeholder="کد پیامک‌شده"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            value={forgotCode}
                            onChange={(e) => setForgotCode(e.target.value)}
                        />
                    </AuthField>
                    <div className="sz-auth-row">
                        <button type="button" className="sz-auth-link" onClick={() => setForgotStep(1)}>
                            تغییر شماره
                        </button>
                        <button
                            type="button"
                            className={`sz-auth-link ${countdown > 0 || isLoading ? "is-disabled" : ""}`}
                            disabled={countdown > 0 || isLoading}
                            onClick={onForgotInitiate}
                        >
                            {countdown > 0 ? `ارسال مجدد (${formatCountdown(countdown)})` : "ارسال مجدد کد"}
                        </button>
                    </div>
                    <AuthSubmit
                        type="button"
                        loading={isLoading}
                        loadingText="در حال بررسی..."
                        onClick={onForgotVerify}
                    >
                        تایید کد
                    </AuthSubmit>
                    <div className="sz-auth-row sz-auth-row-center">
                        <button
                            type="button"
                            className="sz-auth-link"
                            onClick={() => { setForgotStep(0); setError(""); setSuccess(""); }}
                        >
                            بازگشت به ورود
                        </button>
                    </div>
                </div>
            );
        }

        return (
            <div className="sz-auth-form">
                <p className="sz-auth-note">رمز عبور جدید خود را وارد کنید.</p>
                <AuthField label="رمز عبور جدید" icon={<FaLock />}>
                    <Input
                        size="lg"
                        type="password"
                        placeholder="حداقل ۸ کاراکتر"
                        autoComplete="new-password"
                        value={forgotNewPassword}
                        onChange={(e) => setForgotNewPassword(e.target.value)}
                    />
                </AuthField>
                <AuthField label="تکرار رمز عبور جدید" icon={<FaLock />}>
                    <Input
                        size="lg"
                        type="password"
                        placeholder="تکرار رمز عبور"
                        autoComplete="new-password"
                        value={forgotRepeatPassword}
                        onChange={(e) => setForgotRepeatPassword(e.target.value)}
                    />
                </AuthField>
                <AuthSubmit
                    type="button"
                    loading={isLoading}
                    loadingText="در حال ثبت..."
                    onClick={onForgotComplete}
                >
                    ثبت رمز جدید
                </AuthSubmit>
                <div className="sz-auth-row sz-auth-row-center">
                    <button
                        type="button"
                        className="sz-auth-link"
                        onClick={() => { setForgotStep(0); setError(""); setSuccess(""); }}
                    >
                        بازگشت به ورود
                    </button>
                </div>
            </div>
        );
    };

    const renderLoginForm = () => {
        if (forgotStep > 0) return renderForgotFlow();

        if (step === 1) {
            return (
                <div className="sz-auth-form">
                    <AuthField label="شماره موبایل" icon={<FaPhoneAlt />}>
                        <Input
                            size="lg"
                            placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                            inputMode="tel"
                            autoComplete="tel"
                            value={phoneNumber}
                            onChange={handlePhoneChange}
                        />
                    </AuthField>
                    {phoneError && <div className="sz-auth-hint is-error">{phoneError}</div>}
                    <AuthSubmit loading={isLoading} loadingText="در حال بررسی...">
                        ادامه
                    </AuthSubmit>
                </div>
            );
        }

        if (step === 2) {
            return (
                <div className="sz-auth-form">
                    <AuthField label="رمز عبور" icon={<FaLock />}>
                        <Input
                            size="lg"
                            type="password"
                            placeholder="رمز عبور خود را وارد کنید"
                            autoComplete="current-password"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                        />
                    </AuthField>
                    <div className="sz-auth-row">
                        <button
                            type="button"
                            className="sz-auth-link"
                            onClick={() => { setStep(1); setLoginPassword(""); setError(""); setSuccess(""); }}
                        >
                            تغییر شماره
                        </button>
                        <button
                            type="button"
                            className="sz-auth-link"
                            onClick={() => { setForgotStep(1); setStep(1); setError(""); setSuccess(""); }}
                        >
                            فراموشی رمز عبور؟
                        </button>
                    </div>
                    <AuthSubmit loading={isLoading} loadingText="در حال ورود...">
                        ورود به حساب
                    </AuthSubmit>
                </div>
            );
        }

        return (
            <div className="sz-auth-form">
                <p className="sz-auth-note">کد تایید به شماره {toFaDigits(phoneNumber)} ارسال شد.</p>
                <AuthField label="کد تایید" icon={<FaLock />}>
                    <Input
                        size="lg"
                        placeholder="کد پیامک‌شده"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        value={loginCode}
                        onChange={(e) => setLoginCode(e.target.value)}
                    />
                </AuthField>
                <div className="sz-auth-row">
                    <button
                        type="button"
                        className="sz-auth-link"
                        onClick={() => { setStep(1); setLoginCode(""); setError(""); setSuccess(""); }}
                    >
                        تغییر شماره
                    </button>
                    <button
                        type="button"
                        className={`sz-auth-link ${countdown > 0 || resendLoading ? "is-disabled" : ""}`}
                        disabled={countdown > 0 || resendLoading}
                        onClick={handleResendCode}
                    >
                        {resendLoading
                            ? "در حال ارسال..."
                            : countdown > 0
                                ? `ارسال مجدد (${formatCountdown(countdown)})`
                                : "ارسال مجدد کد"}
                    </button>
                </div>
                <AuthSubmit
                    type="button"
                    loading={isLoading}
                    loadingText="در حال تایید..."
                    onClick={onLoginVerifyCode}
                >
                    تایید کد و ورود
                </AuthSubmit>
            </div>
        );
    };

    const renderSignupForm = () => {
        if (step === 1) {
            return (
                <div className="sz-auth-form">
                    <AuthField label="شماره موبایل" icon={<FaPhoneAlt />}>
                        <Input
                            size="lg"
                            placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                            inputMode="tel"
                            autoComplete="tel"
                            value={phoneNumber}
                            onChange={handlePhoneChange}
                        />
                    </AuthField>
                    <AuthSubmit loading={isLoading} loadingText="در حال ارسال...">
                        دریافت کد تایید
                    </AuthSubmit>
                </div>
            );
        }

        if (step === 2) {
            return (
                <div className="sz-auth-form">
                    <p className="sz-auth-note">کد تایید به شماره {toFaDigits(phoneNumber)} ارسال شد.</p>
                    <AuthField label="کد تایید" icon={<FaLock />}>
                        <Input
                            size="lg"
                            placeholder="کد پیامک‌شده"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            value={signupCode}
                            onChange={(e) => setSignupCode(e.target.value)}
                        />
                    </AuthField>
                    <div className="sz-auth-row">
                        <button type="button" className="sz-auth-link" onClick={() => setStep(1)}>
                            تغییر شماره
                        </button>
                        <button
                            type="button"
                            className={`sz-auth-link ${countdown > 0 || resendLoading ? "is-disabled" : ""}`}
                            disabled={countdown > 0 || resendLoading}
                            onClick={handleResendCode}
                        >
                            {resendLoading
                                ? "در حال ارسال..."
                                : countdown > 0
                                    ? `ارسال مجدد (${formatCountdown(countdown)})`
                                    : "ارسال مجدد کد"}
                        </button>
                    </div>
                    <AuthSubmit loading={isLoading} loadingText="در حال بررسی...">
                        تایید و ادامه
                    </AuthSubmit>
                </div>
            );
        }

        return (
            <div className="sz-auth-form">
                <div className="sz-auth-grid">
                    <AuthField label="نام" icon={<FaUserAlt />}>
                        <Input
                            size="lg"
                            placeholder="نام"
                            autoComplete="given-name"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                        />
                    </AuthField>
                    <AuthField label="نام خانوادگی" icon={<FaUserAlt />}>
                        <Input
                            size="lg"
                            placeholder="نام خانوادگی"
                            autoComplete="family-name"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                        />
                    </AuthField>
                </div>

                <AuthField label="کد ملی (اختیاری)" icon={<FaCheck />}>
                    <Input
                        size="lg"
                        placeholder="۱۰ رقم"
                        inputMode="numeric"
                        value={nationalCode}
                        onChange={(e) => setNationalCode(e.target.value)}
                    />
                </AuthField>

                <AuthField
                    label="کد معرف (اختیاری)"
                    icon={<FaUserAlt />}
                    hint={
                        referralChecking ? (
                            "در حال بررسی کد معرف..."
                        ) : referralStatus ? (
                            <span className={referralStatus.valid ? "is-ok" : "is-error"}>
                                {referralStatus.message}
                            </span>
                        ) : referralCode ? (
                            "کد معرف ثبت شد."
                        ) : null
                    }
                >
                    <Input
                        size="lg"
                        placeholder="کد دعوت یا کد ملی معرف"
                        value={referralCode}
                        onChange={handleReferralChange}
                        onBlur={checkReferralCode}
                    />
                </AuthField>

                <div className="sz-auth-grid">
                    <AuthField label="رمز عبور" icon={<FaLock />}>
                        <Input
                            size="lg"
                            type="password"
                            placeholder="حداقل ۸ کاراکتر"
                            autoComplete="new-password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </AuthField>
                    <AuthField label="تکرار رمز عبور" icon={<FaLock />}>
                        <Input
                            size="lg"
                            type="password"
                            placeholder="تکرار رمز عبور"
                            autoComplete="new-password"
                            value={repeatPassword}
                            onChange={(e) => setRepeatPassword(e.target.value)}
                        />
                    </AuthField>
                </div>

                <p className="sz-auth-terms">
                    با ثبت‌نام، <a href="/terms" target="_blank" rel="noreferrer">قوانین و مقررات</a> سون زر را می‌پذیرم.
                </p>

                <AuthSubmit loading={isLoading} loadingText="در حال ثبت‌نام...">
                    ثبت‌نام و ایجاد حساب
                </AuthSubmit>
            </div>
        );
    };

    return (
        <IconContext.Provider value={iconStyle}>
            <div className="sz-auth-card">
                <div className="sz-auth-head">
                    <span className="sz-auth-mark" aria-hidden="true">
                        <BsCoin />
                    </span>
                    <div>
                        <div className="sz-auth-brand">سون زر</div>
                        <h1 className="sz-auth-title">
                            {activeTab === "login" ? "ورود به حساب کاربری" : "ساخت حساب کاربری"}
                        </h1>
                    </div>
                </div>

                <div className="sz-auth-tabs" role="tablist" aria-label="ورود یا ثبت‌نام">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "login"}
                        className={`sz-auth-tab${activeTab === "login" ? " is-active" : ""}`}
                        onClick={() => {
                            setActiveTab("login");
                            setStep(1);
                            setForgotStep(0);
                            setExpiredNotice(false);
                            setError("");
                            setSuccess("");
                        }}
                    >
                        ورود
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "signup"}
                        className={`sz-auth-tab${activeTab === "signup" ? " is-active" : ""}`}
                        onClick={() => {
                            setActiveTab("signup");
                            setStep(1);
                            setForgotStep(0);
                            setExpiredNotice(false);
                            setError("");
                            setSuccess("");
                        }}
                    >
                        ثبت‌نام
                    </button>
                </div>

                {expiredNotice && !error && (
                    <div className="sz-auth-alert is-warn" role="status">
                        نشست شما منقضی شده است؛ لطفاً دوباره وارد شوید.
                    </div>
                )}
                {error && (
                    <div className="sz-auth-alert is-error" role="alert">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="sz-auth-alert is-ok" role="status">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate>
                    {activeTab === "login" ? renderLoginForm() : renderSignupForm()}
                </form>
            </div>
        </IconContext.Provider>
    );
};

export default LoginForm;
