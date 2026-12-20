"use client";
import Input from "@/components/elements/form/input/input";
import {Button} from "@/components/elements/button/Button";
import Title from "@/components/elements/title/Title";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FaLock, FaPhoneAlt, FaUserAlt, FaCheck, FaSpinner } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
// Fix icon issue by importing directly
import { IconContext } from "react-icons";

const LoginForm = () => {
    // Set global icon context for all icons in this component
    const iconStyle = { color: '#b47d27', size: '1.2em' };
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
        const maxAge = 7 * 24 * 60 * 60;
        const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; secure' : '';
        document.cookie = `userToken=${data.accessToken}; path=/; max-age=${maxAge}; samesite=lax${secure}`;
        if (data.user) {
            localStorage.setItem('user', JSON.stringify(data.user));
        }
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
        if (res.ok && data.exists) { setStep(2); setSuccess('رمز عبور خود را وارد کنید'); toast.success('شماره تأیید شد؛ رمز عبور را وارد کنید'); }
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
                        setSuccess('رمز عبور خود را وارد کنید');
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

    const renderLoginForm = () => {
        if (step === 1) {
            return (
                <>
                    <div className="relative mb-6">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaPhoneAlt />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="شماره تلفن خود را وارد نمایید" 
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={phoneNumber}
                            onChange={handlePhoneChange}
                        />
                        {phoneError && (
                            <div className="mt-1 text-xs text-red-500">{phoneError}</div>
                        )}
                    </div>
                    <Button 
                        type={"submit"}
                        classes={'p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all disabled:opacity-50 flex items-center justify-center gap-2'}
                        disabled={isLoading || !isValidIranMobile(normalizeIranPhone(phoneNumber))}
                    >
                        {isLoading && <FaSpinner className="animate-spin" />}
                        {isLoading ? 'در حال بررسی...' : 'شروع ورود'}
                    </Button>
                </>
            );
        } else if (step === 2) {
            return (
                <>
                    <div className="relative mb-6">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaLock />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="رمز عبور خود را وارد کنید" 
                            type="password"
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={loginPassword}
                            onChange={(e) => setLoginPassword(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-between mb-6">
                        <button 
                            type="button" 
                            className="text-sm text-[#b47d27] hover:underline"
                            onClick={() => setStep(1)}
                        >
                            تغییر شماره تلفن
                        </button>
                        <button
                            type="button"
                            className="text-sm text-[#b47d27] hover:underline"
                            onClick={() => { setForgotStep(1); setStep(1); }}
                        >
                            فراموشی رمز عبور؟
                        </button>
                    </div>
                    <Button 
                        type={"submit"}
                        classes={`p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} flex items-center justify-center gap-2`}
                        disabled={isLoading}
                    >
                        {isLoading && <FaSpinner className="animate-spin" />}
                        {isLoading ? 'در حال تأیید...' : 'تأیید رمز عبور'}
                    </Button>
                </>
            );
        } else if (step === 3) {
            return (
                <>
                    <div className="text-sm text-slate-600 mb-4">
                        کد تایید به شماره {phoneNumber} ارسال شد.
                    </div>
                    <div className="relative mb-6">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaLock />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="کد تایید را وارد نمایید" 
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={loginCode}
                            onChange={(e) => setLoginCode(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-between mb-6">
                        <button 
                            type="button" 
                            className="text-sm text-[#b47d27] hover:underline"
                            onClick={() => setStep(1)}
                        >
                            تغییر شماره تلفن
                        </button>
                        <button 
                            type="button" 
                            className={`text-sm text-[#b47d27] hover:underline ${countdown > 0 || resendLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            disabled={countdown > 0 || resendLoading}
                            onClick={handleResendCode}
                        >
                            {resendLoading ? 'در حال ارسال...' : countdown > 0 ? `ارسال مجدد کد (${formatCountdown(countdown)})` : 'ارسال مجدد کد'}
                        </button>
                    </div>
                    <Button 
                        type={"button"}
                        classes={`p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''} flex items-center justify-center gap-2`}
                        disabled={isLoading}
                        onClick={onLoginVerifyCode}
                    >
                        {isLoading && <FaSpinner className="animate-spin" />}
                        {isLoading ? 'در حال تأیید...' : 'تأیید کد و ورود'}
                    </Button>
                </>
            );
        }
    };

    const renderSignupForm = () => {
        if (step === 1) {
            return (
                <>
                    <div className="relative mb-6">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaPhoneAlt />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="شماره تلفن خود را وارد نمایید" 
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                        />
                    </div>
                    <Button 
                        type={"submit"}
                        classes={`p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                        disabled={isLoading}
                    >
                        {isLoading ? 'در حال ارسال...' : 'دریافت کد تایید'}
                    </Button>
                </>
            );
        } else if (step === 2) {
            return (
                <>
                    <div className="text-sm text-slate-600 mb-4">
                        کد تایید به شماره {phoneNumber} ارسال شد.
                    </div>
                    <div className="relative mb-6">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaLock />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="کد تایید را وارد نمایید" 
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={signupCode}
                            onChange={(e) => setSignupCode(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-between mb-6">
                        <button 
                            type="button" 
                            className="text-sm text-[#b47d27] hover:underline"
                            onClick={() => setStep(1)}
                        >
                            تغییر شماره تلفن
                        </button>
                        <button 
                            type="button" 
                            className={`text-sm text-[#b47d27] hover:underline ${countdown > 0 || resendLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            onClick={handleResendCode}
                            disabled={countdown > 0 || resendLoading}
                        >
                            {resendLoading ? 'در حال ارسال...' : countdown > 0 ? `ارسال مجدد کد (${formatCountdown(countdown)})` : 'ارسال مجدد کد'}
                        </button>
                    </div>
                    <Button 
                        type={"submit"}
                        classes={'p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all'}
                    >
                        تایید و ادامه
                    </Button>
                </>
            );
        } else {
            return (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                        <div className="relative">
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                                <FaUserAlt />
                            </div>
                            <Input 
                                size={'lg'} 
                                placeholder="نام"
                                classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                            />
                        </div>
                        <div className="relative">
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaUserAlt />
                        </div>
                        <Input 
                            size={'lg'} 
                                placeholder="نام خانوادگی"
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                        />
                        </div>
                    </div>
                    <div className="relative mb-2">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaUserAlt />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="کد معرف یا کد ملی معرف (اختیاری)"
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={referralCode}
                            onChange={handleReferralChange}
                            onBlur={checkReferralCode}
                        />
                    </div>
                    <div className="mb-6 min-h-[1.25rem] text-xs">
                        {referralChecking ? (
                            <span className="text-slate-500">در حال بررسی کد معرف...</span>
                        ) : referralStatus ? (
                            <span className={referralStatus.valid ? 'text-green-600' : 'text-red-500'}>
                                {referralStatus.message}
                            </span>
                        ) : referralCode ? (
                            <span className="text-slate-500">
                                {/^\d{10}$/.test(normalizeReferralInput(referralCode).replace(/[^A-Za-z0-9]/g, ''))
                                    ? 'کد ملی معرف شناسایی شد و به عنوان معرفی با کد ملی ثبت می‌شود.'
                                    : 'کد دعوت معرف شناسایی شد.'}
                            </span>
                        ) : (
                            <span className="text-slate-400">کد دعوت دریافتی یا کد ملی معرف را وارد کنید.</span>
                        )}
                    </div>
                    <div className="relative mb-6">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaCheck />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="کد ملی" 
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={nationalCode}
                            onChange={(e) => setNationalCode(e.target.value)}
                        />
                    </div>
                    <div className="relative mb-6">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaLock />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="رمز عبور"
                            type="password"
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </div>
                    <div className="relative mb-6">
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                            <FaLock />
                        </div>
                        <Input 
                            size={'lg'} 
                            placeholder="تکرار رمز عبور"
                            type="password"
                            classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                            value={repeatPassword}
                            onChange={(e) => setRepeatPassword(e.target.value)}
                        />
                    </div>
                    <div className="text-xs text-slate-500 mb-6">
                        با ثبت‌نام در سون زر، <a href="#" className="text-[#b47d27] hover:underline">قوانین و مقررات</a> سایت را می‌پذیرم.
                    </div>
                    <Button 
                        type={"submit"}
                        classes={'p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all'}
                    >
                        ثبت‌نام و ایجاد حساب
                    </Button>
                </>
            );
        }
    };

    return (
        <IconContext.Provider value={iconStyle}>
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="flex flex-col md:flex-row">
                {/* Gold-themed side panel */}
                <div className="md:w-1/2 bg-gradient-to-br from-[#b47d27] to-[#d4a04f] p-8 text-white relative">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10">
                        <div className="absolute top-10 left-10 w-20 h-20 rounded-full border-8 border-white"></div>
                        <div className="absolute bottom-40 right-10 w-16 h-16 rounded-full border-4 border-white"></div>
                        <div className="absolute bottom-20 left-20 w-12 h-12 rounded-full border-2 border-white"></div>
                    </div>
                    
                    <div className="relative z-10">
                        <div className="flex items-center mb-8">
                            <BsCoin className="text-4xl text-yellow-200 mr-3" />
                            <h2 className="text-2xl font-bold">سون زر</h2>
                        </div>
                        
                        <h3 className="text-3xl font-bold mb-6">به دنیای سرمایه‌گذاری طلا خوش آمدید</h3>
                        
                        <p className="mb-8 text-white/80">
                            با سون زر، امن‌ترین و آسان‌ترین راه برای سرمایه‌گذاری در بازار طلا را تجربه کنید. بدون نیاز به نگهداری فیزیکی، با هر مبلغی که می‌خواهید سرمایه‌گذاری کنید.
                        </p>
                        
                        <div className="space-y-4">
                            <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-3">
                                    <FaCheck className="text-yellow-200" />
                                </div>
                                <p>امنیت بالا و تضمین اصالت طلا</p>
                            </div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-3">
                                    <FaCheck className="text-yellow-200" />
                                </div>
                                <p>معاملات آنی و بدون محدودیت زمانی</p>
                            </div>
                            <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-3">
                                    <FaCheck className="text-yellow-200" />
                                </div>
                                <p>کارمزد پایین و شفافیت در معاملات</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                {/* Form side */}
                <div className="md:w-1/2 p-8">
                    <div className="mb-8">
                        <div className="flex border-b">
                            <button 
                                className={`pb-2 px-4 text-lg font-bold ${activeTab === 'login' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                                onClick={() => {setActiveTab('login'); setStep(1);}}
                            >
                                ورود
                            </button>
                            <button 
                                className={`pb-2 px-4 text-lg font-bold ${activeTab === 'signup' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                                onClick={() => {setActiveTab('signup'); setStep(1);}}
                            >
                                ثبت‌نام
                            </button>
                        </div>
                    </div>
                    
                           <form onSubmit={handleSubmit} noValidate>
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm text-center">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm text-center">
                                {success}
                            </div>
                        )}
                        {activeTab === 'login' ? (
                            <>
                                <div className="mb-6">
                                    <h3 className="text-xl font-bold mb-2">خوش آمدید</h3>
                                    <p className="text-slate-600">
                                        برای ورود به حساب کاربری خود، شماره تلفن همراه خود را وارد کنید.
                                    </p>
                                </div>
                                {forgotStep ? (
                                    <>
                                        {forgotStep === 1 && (
                                            <>
                                                <div className="relative mb-6">
                                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                                                        <FaPhoneAlt />
                                                    </div>
                                                    <Input
                                                        size={'lg'}
                                                        placeholder="شماره تلفن خود را وارد نمایید"
                                                        classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                                                        value={phoneNumber}
                                                        onChange={(e) => setPhoneNumber(e.target.value)}
                                                    />
                                                </div>
                                                <Button
                                                    type={"button"}
                                                    classes={`p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                    onClick={onForgotInitiate}
                                                    disabled={isLoading}
                                                >
                                                    {isLoading ? <FaSpinner className="animate-spin" /> : null}
                                                    {isLoading ? 'در حال ارسال...' : 'ارسال کد بازیابی'}
                                                </Button>
                                            </>
                                        )}
                                        {forgotStep === 2 && (
                                            <>
                                                <div className="text-sm text-slate-600 mb-4">
                                                    کد بازیابی به شماره {phoneNumber} ارسال شد.
                                                </div>
                                                <div className="relative mb-6">
                                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                                                        <FaLock />
                                                    </div>
                                                    <Input
                                                        size={'lg'}
                                                        placeholder="کد تایید را وارد نمایید"
                                                        classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                                                        value={forgotCode}
                                                        onChange={(e) => setForgotCode(e.target.value)}
                                                    />
                                                </div>
                                                <div className="flex justify-between mb-2">
                                                    <button
                                                        type="button"
                                                        className="text-sm text-[#b47d27] hover:underline"
                                                        onClick={() => { setForgotStep(1); }}
                                                    >
                                                        تغییر شماره تلفن
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className={`text-sm text-[#b47d27] hover:underline ${countdown > 0 || isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        disabled={countdown > 0 || isLoading}
                                                        onClick={onForgotInitiate}
                                                    >
                                                        {countdown > 0 ? `ارسال مجدد کد (${formatCountdown(countdown)})` : 'ارسال مجدد کد'}
                                                    </button>
                                                </div>
                                                <Button
                                                    type={"button"}
                                                    classes={'p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all disabled:opacity-50'}
                                                    onClick={onForgotVerify}
                                                    disabled={isLoading}
                                                >
                                                    تایید کد
                                                </Button>
                                            </>
                                        )}
                                        {forgotStep === 3 && (
                                            <>
                                                <div className="relative mb-6">
                                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                                                        <FaLock />
                                                    </div>
                                                    <Input
                                                        size={'lg'}
                                                        placeholder="رمز عبور جدید"
                                                        type="password"
                                                        classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                                                        value={forgotNewPassword}
                                                        onChange={(e) => setForgotNewPassword(e.target.value)}
                                                    />
                                                </div>
                                                <div className="relative mb-6">
                                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none flex items-center justify-center">
                                                        <FaLock />
                                                    </div>
                                                    <Input
                                                        size={'lg'}
                                                        placeholder="تکرار رمز عبور"
                                                        type="password"
                                                        classes="pr-10 border-[#b47d27]/30 focus:border-[#b47d27]"
                                                        value={forgotRepeatPassword}
                                                        onChange={(e) => setForgotRepeatPassword(e.target.value)}
                                                    />
                                                </div>
                                                <Button
                                                    type={"button"}
                                                    classes={'p-3 mt-3 font-bold w-full bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white hover:from-[#a06c1e] hover:to-[#c29142] transition-all disabled:opacity-50'}
                                                    onClick={onForgotComplete}
                                                    disabled={isLoading}
                                                >
                                                    ثبت رمز جدید
                                                </Button>
                                            </>
                                        )}
                                    </>
                                ) : (
                                    renderLoginForm()
                                )}
                            </>
                        ) : (
                            <>
                                <div className="mb-6">
                                    <h3 className="text-xl font-bold mb-2">ایجاد حساب کاربری</h3>
                                    <p className="text-slate-600">
                                        برای ثبت‌نام و ایجاد حساب کاربری، اطلاعات خود را وارد کنید.
                                    </p>
                                </div>
                                {renderSignupForm()}
                            </>
                        )}
                    </form>
                </div>
            </div>
        </div>
        </IconContext.Provider>
    );
};

export default LoginForm;