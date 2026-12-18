"use client";
import LogoText from "@/components/vector/LogoText";
import Link from "next/link";
import routes from "@/config/routes";
import './_top-navbar.scss'
import {Button} from "@/components/elements/button/Button";
import Container from "@/components/elements/container/Container";
import { usePathname } from 'next/navigation'
import {useEffect, useState, useRef} from "react";
import API_CONFIG from "@/config/api";
import { FaBars, FaTimes, FaUserCircle, FaChartLine } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";

const TopNavbar = () => {
    const pathname = usePathname();
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [goldPrice, setGoldPrice] = useState("-");
    const [priceChange, setPriceChange] = useState("");
    const [previousPrice, setPreviousPrice] = useState(null);
    const [showPriceTooltip, setShowPriceTooltip] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);
    
    // State برای ذخیره همه قیمت‌ها با ساختار جدید
    const [allPrices, setAllPrices] = useState({
        geram18: null,        // طلای 18 عیار
        geram24: null,        // طلای 24 عیار
        mazane: null,         // مظنه (آب‌شده)
        ons: null,            // اونس (به دلار)
        dollar: null,         // دلار
        tether: null,         // تتر
        nimSeke: null,        // نیم سکه
        robSeke: null,        // ربع سکه
        tamamSeke: null,      // تمام سکه (امامی)
        baharSeke: null,      // سکه بهار آزادی
        euro: null,           // یورو
        pound: null,          // پوند
        lastUpdate: "",
        rawDate: "",
        rawTime: ""
    });
    
    const intervalRef = useRef(null);
    const isMountedRef = useRef(true);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 10) {
                setIsScrolled(true);
            } else {
                setIsScrolled(false);
            }
        };
        
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Check authentication status
    useEffect(() => {
        const checkAuthStatus = () => {
            const getCookie = (name) => {
                const value = `; ${document.cookie}`;
                const parts = value.split(`; ${name}=`);
                if (parts.length === 2) return parts.pop().split(';').shift();
                return null;
            };
            
            const token = getCookie('userToken');
            const userData = localStorage.getItem('user');
            
            if (token && userData) {
                try {
                    const user = JSON.parse(userData);
                    setIsLoggedIn(true);
                    setUser(user);
                } catch (error) {
                    console.error('Error parsing user data:', error);
                    setIsLoggedIn(false);
                    setUser(null);
                }
            } else {
                setIsLoggedIn(false);
                setUser(null);
            }
        };

        checkAuthStatus();
        
        const handleStorageChange = (e) => {
            if (e.key === 'user') {
                checkAuthStatus();
            }
        };
        
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const formatRial = (value) => {
        try {
            const number = typeof value === 'number' 
                ? value 
                : Number(String(value).replace(/[^0-9.-]/g, ''));
            if (!isFinite(number)) return '-';
            return number.toLocaleString('fa-IR');
        } catch {
            return '-';
        }
    };

    const formatDollar = (value) => {
        try {
            const number = typeof value === 'number' ? value : Number(value);
            if (!isFinite(number)) return '-';
            return number.toLocaleString('fa-IR');
        } catch {
            return '-';
        }
    };

    const normalizePrice = (val) => {
        if (val == null) return NaN;
        const num = Number(String(val).replace(/[^0-9.-]/g, ''));
        return isFinite(num) ? num : NaN;
    };

    // تابع کمکی برای پیدا کردن آیتم با سیمبل
    const findItemBySymbol = (data, symbol) => {
        if (!data) return null;
        
        // جستجو در بخش gold
        if (data.gold) {
            const found = data.gold.find(item => item.symbol === symbol);
            if (found) return found;
        }
        
        // جستجو در بخش currency
        if (data.currency) {
            const found = data.currency.find(item => item.symbol === symbol);
            if (found) return found;
        }
        
        // جستجو در بخش cryptocurrency
        if (data.cryptocurrency) {
            const found = data.cryptocurrency.find(item => item.symbol === symbol);
            if (found) return found;
        }
        
        return null;
    };

    const fetchAllPrices = async () => {
        try {
            const baseUrl = API_CONFIG.baseUrl || 'http://localhost:3000';
            const res = await fetch(`${baseUrl}/gold-price/all`, { 
                cache: 'no-store',
                headers: { 'Cache-Control': 'no-cache' }
            });
            
            if (!res.ok) return;
            
            const result = await res.json();
            
            if (result.success && result.data) {
                const data = result.data;
                
                // پیدا کردن آیتم‌ها با سیمبل
                const gold18 = findItemBySymbol(data, 'IR_GOLD_18K');
                const gold24 = findItemBySymbol(data, 'IR_GOLD_24K');
                const meltedGold = findItemBySymbol(data, 'IR_GOLD_MELTED');
                const goldOunce = findItemBySymbol(data, 'XAUUSD');
                const dollar = findItemBySymbol(data, 'USD');
                const tether = findItemBySymbol(data, 'USDT_IRT');
                const halfCoin = findItemBySymbol(data, 'IR_COIN_HALF');
                const quarterCoin = findItemBySymbol(data, 'IR_COIN_QUARTER');
                const emamiCoin = findItemBySymbol(data, 'IR_COIN_EMAMI');
                const baharCoin = findItemBySymbol(data, 'IR_COIN_BAHAR');
                const euro = findItemBySymbol(data, 'EUR');
                const pound = findItemBySymbol(data, 'GBP');
                
                // استخراج قیمت 18 عیار
                const gold18Num = gold18 ? normalizePrice(gold18.price) : NaN;
                
                if (isMountedRef.current && isFinite(gold18Num)) {
                    setGoldPrice(formatRial(gold18Num));
                    
                    // محاسبه تغییرات
                    setPreviousPrice((prev) => {
                        if (typeof prev === 'number' && prev !== gold18Num) {
                            const diff = gold18Num - prev;
                            const pct = prev === 0 ? 0 : (diff / prev) * 100;
                            const sign = diff >= 0 ? '+' : '';
                            setPriceChange(`${sign}${pct.toFixed(2)}%`);
                        } else if (prev === null) {
                            setPriceChange("");
                        }
                        return gold18Num;
                    });
                    
                    // ذخیره همه قیمت‌ها با ساختار جدید
                    setAllPrices({
                        geram18: gold18 ? formatRial(gold18.price) : '-',
                        geram24: gold24 ? formatRial(gold24.price) : '-',
                        mazane: meltedGold ? formatRial(meltedGold.price) : '-',
                        ons: goldOunce ? formatDollar(goldOunce.price) : '-',
                        dollar: dollar ? formatRial(dollar.price) : '-',
                        tether: tether ? formatRial(tether.price) : '-',
                        nimSeke: halfCoin ? formatRial(halfCoin.price) : '-',
                        robSeke: quarterCoin ? formatRial(quarterCoin.price) : '-',
                        tamamSeke: emamiCoin ? formatRial(emamiCoin.price) : '-',
                        baharSeke: baharCoin ? formatRial(baharCoin.price) : '-',
                        euro: euro ? formatRial(euro.price) : '-',
                        pound: pound ? formatRial(pound.price) : '-',
                        lastUpdate: `${gold18?.date || ''} - ${gold18?.time || ''}`,
                        rawDate: gold18?.date || '',
                        rawTime: gold18?.time || ''
                    });
                    
                    console.log('Navbar prices updated (new API):', {
                        gold18: gold18Num,
                        dollar: dollar?.price,
                        tether: tether?.price,
                        emamiCoin: emamiCoin?.price,
                        date: gold18?.date,
                        time: gold18?.time
                    });
                }
            }
        } catch (error) {
            console.error('Error fetching prices for navbar:', error);
        }
    };

    // Fetch live gold price from server (polling every 60 seconds)
    useEffect(() => {
        isMountedRef.current = true;
        
        // دریافت اولیه
        fetchAllPrices();
        
        // تنظیم بازه 60 ثانیه‌ای
        const intervalMs = 60000; // 1 دقیقه
        
        intervalRef.current = setInterval(fetchAllPrices, intervalMs);
        
        console.log(`Navbar price update interval set to ${intervalMs / 1000} seconds`);
        
        return () => {
            isMountedRef.current = false;
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, []);

    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    const navbarClass = pathname !== '/' || isScrolled 
        ? 'border-b bg-white shadow-md text-slate-800' 
        : 'bg-transparent text-white';

    return (
        <nav className={`top-navbar fixed top-0 right-0 w-full z-50 transition-all duration-300 ${navbarClass}`}>
            {/* Top bar with gold price */}
            <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white py-1 px-4 text-xs md:text-sm">
                <Container>
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <span className="hidden md:inline">قیمت لحظه‌ای طلای 18 عیار:</span>
                            <span className="font-bold flex items-center gap-1 relative" 
                                  onMouseEnter={() => setShowPriceTooltip(true)}
                                  onMouseLeave={() => setShowPriceTooltip(false)}>
                                <BsCoin className="text-yellow-200" /> 
                                {goldPrice} تومان
                                <span className={`mr-1 text-xs ${priceChange.startsWith('+') ? 'text-green-200' : priceChange.startsWith('-') ? 'text-red-200' : ''}`}>
                                    {priceChange}
                                </span>
                                
                                {/* Tooltip با قیمت‌های مختلف */}
                                {showPriceTooltip && (
                                    <div className="absolute top-full right-0 mt-2 bg-white text-slate-800 p-4 rounded-md shadow-lg z-50 w-72">
                                        <div className="space-y-2">
                                            {/* طلای 18 عیار */}
                                            <div className="flex justify-between items-center border-b pb-2">
                                                <span className="font-medium">طلای 18 عیار:</span>
                                                <span className="font-bold text-[#b47d27]">{allPrices.geram18 || '-'} تومان</span>
                                            </div>
                                            
                                            {/* طلای 24 عیار */}
                                            <div className="flex justify-between items-center">
                                                <span className="font-medium">طلای 24 عیار:</span>
                                                <span className="font-bold">{allPrices.geram24 || '-'} تومان</span>
                                            </div>
                                            
                                            {/* مظنه */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">مظنه (آب‌شده):</span>
                                                <span className="font-bold">{allPrices.mazane || '-'} تومان</span>
                                            </div> */}
                                            
                                            {/* اونس (به دلار) */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">اونس جهانی:</span>
                                                <span className="font-bold">{allPrices.ons || '-'} دلار</span>
                                            </div> */}
                                            
                                            {/* دلار */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">دلار:</span>
                                                <span className="font-bold">{allPrices.dollar || '-'} تومان</span>
                                            </div>
                                             */}
                                            {/* تتر */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">تتر:</span>
                                                <span className="font-bold">{allPrices.tether || '-'} تومان</span>
                                            </div>
                                             */}
                                            {/* یورو */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">یورو:</span>
                                                <span className="font-bold">{allPrices.euro || '-'} تومان</span>
                                            </div> */}
                                            
                                            {/* پوند */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">پوند:</span>
                                                <span className="font-bold">{allPrices.pound || '-'} تومان</span>
                                            </div> */}
                                            
                                            {/* نیم سکه */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">نیم سکه:</span>
                                                <span className="font-bold">{allPrices.nimSeke || '-'} تومان</span>
                                            </div> */}
                                            
                                            {/* ربع سکه */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">ربع سکه:</span>
                                                <span className="font-bold">{allPrices.robSeke || '-'} تومان</span>
                                            </div>
                                             */}
                                            {/* تمام سکه (امامی) */}
                                            {/* <div className="flex justify-between items-center border-t pt-2 mt-2">
                                                <span className="font-medium">سکه امامی:</span>
                                                <span className="font-bold text-[#b47d27]">{allPrices.tamamSeke || '-'} تومان</span>
                                            </div> */}
                                            
                                            {/* سکه بهار آزادی */}
                                            {/* <div className="flex justify-between items-center">
                                                <span className="font-medium">بهار آزادی:</span>
                                                <span className="font-bold">{allPrices.baharSeke || '-'} تومان</span>
                                            </div> */}
                                        </div>
                                        
                                        <div className="mt-3 pt-2 border-t text-center">
                                            <p className="text-xs text-slate-400">
                                                آخرین به‌روزرسانی: {allPrices.lastUpdate || 'در حال دریافت...'}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </span>
                        </div>
                        <div className="flex gap-4">
                            <Link href={'/contact'} className="hover:text-yellow-200 transition-colors">
                                تماس با ما
                            </Link>
                            <Link href={'/about'} className="hover:text-yellow-200 transition-colors">
                                درباره ما
                            </Link>
                        </div>
                    </div>
                </Container>
            </div>
            
            {/* Main navigation */}
            <Container classes={'flex items-center justify-between py-3 px-6'}>
                <div className="flex items-center">
                    <Link href={routes.home} className="ml-6">
                        <LogoText />
                    </Link>
                    
                    {/* Desktop navigation links */}
                    <div className="hidden lg:flex gap-8 text-base items-center mr-4">
                        <Link href={routes.home} className={`nav-link relative py-2 ${pathname === '/' ? 'active font-bold' : ''}`}>
                            صفحه اصلی
                        </Link>
                        <Link href="/guide" className={`nav-link relative py-2 ${pathname === '/guide' ? 'active font-bold' : ''}`}>
                            راهنمای خرید
                        </Link>
                        <Link href="/gold-price" className={`nav-link relative py-2 ${pathname === '/gold-price' ? 'active font-bold' : ''}`}>
                            قیمت طلا
                        </Link>
                        <Link href="/terms" className={`nav-link relative py-2 ${pathname === '/terms' ? 'active font-bold' : ''}`}>
                            قوانین و مقررات
                        </Link>
                        <Link href="/faq" className={`nav-link relative py-2 ${pathname === '/faq' ? 'active font-bold' : ''}`}>
                            سوالات متداول
                        </Link>
                        <Link href="/about" className={`nav-link relative py-2 ${pathname === '/about' ? 'active font-bold' : ''}`}>
                            درباره ما
                        </Link>
                        <Link href="/contact" className={`nav-link relative py-2 ${pathname === '/contact' ? 'active font-bold' : ''}`}>
                            تماس با ما
                        </Link>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    {/* Live price button - Desktop only */}
                    <div className="hidden lg:flex items-center gap-2 bg-[#b47d27]/10 px-3 py-2 rounded-lg">
                        <FaChartLine className="text-[#b47d27]" />
                        <span className="text-sm font-bold text-[#b47d27]">نمودار قیمت</span>
                    </div>
                    
                    {/* Desktop login/register buttons */}
                    <div className="hidden lg:flex items-center gap-3">
                        {isLoggedIn ? (
                            <div className="flex items-center gap-3">
                                <Link 
                                    href="/user" 
                                    className="bg-[#b47d27] hover:bg-[#a06c1e] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                                >
                                    پنل کاربری
                                </Link>
                            </div>
                        ) : (
                            <Link 
                                href={routes.login} 
                                className="bg-[#b47d27] hover:bg-[#a06c1e] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                            >
                                ورود | ثبت‌نام
                            </Link>
                        )}
                    </div>
                    
                    {/* Mobile menu button */}
                    <button 
                        className="lg:hidden text-2xl" 
                        onClick={toggleMobileMenu}
                        aria-label="Toggle menu"
                    >
                        {mobileMenuOpen ? <FaTimes /> : <FaBars />}
                    </button>
                </div>
            </Container>
            
            {/* Mobile menu */}
            <div className={`lg:hidden bg-white shadow-lg absolute w-full transition-all duration-300 overflow-hidden ${mobileMenuOpen ? 'h-screen opacity-100' : 'h-0 opacity-0'}`}>
                <div className="p-4 flex flex-col gap-4">
                    <Link href={routes.home} className="block py-3 px-4 border-b hover:bg-slate-50 text-slate-800 font-medium">
                        صفحه اصلی
                    </Link>
                    <Link href="/guide" className="block py-3 px-4 border-b hover:bg-slate-50 text-slate-800 font-medium">
                        راهنمای خرید
                    </Link>
                    <Link href="/gold-price" className="block py-3 px-4 border-b hover:bg-slate-50 text-slate-800 font-medium">
                        قیمت طلا
                    </Link>
                    <Link href="/terms" className="block py-3 px-4 border-b hover:bg-slate-50 text-slate-800 font-medium">
                        قوانین و مقررات
                    </Link>
                    <Link href="/faq" className="block py-3 px-4 border-b hover:bg-slate-50 text-slate-800 font-medium">
                        سوالات متداول
                    </Link>
                    <Link href="/about" className="block py-3 px-4 border-b hover:bg-slate-50 text-slate-800 font-medium">
                        درباره ما
                    </Link>
                    <Link href="/contact" className="block py-3 px-4 border-b hover:bg-slate-50 text-slate-800 font-medium">
                        تماس با ما
                    </Link>
                    {isLoggedIn ? (
                        <Link href="/user" className="block py-3 px-4 border-b hover:bg-slate-50 bg-[#b47d27]/10 text-[#b47d27] font-bold">
                            پنل کاربری
                        </Link>
                    ) : (
                        <Link href={routes.login} className="block py-3 px-4 border-b hover:bg-slate-50 bg-[#b47d27]/10 text-[#b47d27] font-bold">
                            ورود | ثبت‌نام
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}

export default TopNavbar;