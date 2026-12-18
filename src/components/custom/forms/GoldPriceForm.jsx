"use client";
import { useEffect, useState, useRef } from "react";
import API_CONFIG from "@/config/api";
import { useRouter } from "next/navigation";
import routes from "@/config/routes";

const GoldPriceForm = () => {
    const router = useRouter();
    const [price, setPrice] = useState("-");
    const [prevPriceNum, setPrevPriceNum] = useState(null);
    const [perGramPriceNum, setPerGramPriceNum] = useState(null);
    const [changePct, setChangePct] = useState("");
    const [buyPayRial, setBuyPayRial] = useState("");
    const [buyMg, setBuyMg] = useState("");
    const [sellMg, setSellMg] = useState("");
    const [sellReceiveRial, setSellReceiveRial] = useState("");
    const [buyLastEdited, setBuyLastEdited] = useState(null);
    const [sellLastEdited, setSellLastEdited] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [lastUpdateTime, setLastUpdateTime] = useState("");
    const intervalRef = useRef(null);
    const isMountedRef = useRef(true);
    const [activeTab, setActiveTab] = useState('buy');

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
                    JSON.parse(userData);
                    setIsLoggedIn(true);
                } catch (error) {
                    console.error('Error parsing user data:', error);
                    setIsLoggedIn(false);
                }
            } else {
                setIsLoggedIn(false);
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

    // Format number to Rial (تومان)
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

    const normalizePrice = (val) => {
        if (val == null) return NaN;
        const num = Number(String(val).replace(/[^0-9.-]/g, ''));
        return isFinite(num) ? num : NaN;
    };

    // تابع کمکی برای پیدا کردن آیتم با سیمبل (دقیقاً مانند TopNavbar)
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

    const fetchPrice = async () => {
        try {
            const baseUrl = API_CONFIG.baseUrl || 'http://localhost:3000';
            // ✅ دقیقاً مانند TopNavbar
            const res = await fetch(`${baseUrl}/gold-price/all`, { 
                cache: 'no-store',
                headers: { 'Cache-Control': 'no-cache' }
            });
            
            if (!res.ok) {
                console.error('Response not OK:', res.status);
                return;
            }
            
            const result = await res.json();
            console.log('Full API response:', result); // لاگ کامل برای دیباگ
            
            // ✅ بررسی ساختار داده - دقیقاً مانند TopNavbar
            if (result.success && result.data) {
                // ✅ داده اصلی در result.data.raw است
                const rawData = result.data.raw || result.data;
                console.log('Raw data:', rawData);
                
                // پیدا کردن طلای 18 عیار
                const gold18 = findItemBySymbol(rawData, 'IR_GOLD_18K');
                console.log('Gold 18 found:', gold18);
                
                if (!gold18) {
                    console.warn('Gold 18K not found in data');
                    return;
                }
                
                // استخراج قیمت
                const gold18Price = typeof gold18.price === 'string' 
                    ? parseInt(gold18.price, 10) 
                    : gold18.price;
                
                const num = normalizePrice(gold18Price);
                console.log('Normalized price:', num);
                
                if (isMountedRef.current && isFinite(num)) {
                    const formattedPrice = formatRial(num);
                    setPrice(formattedPrice);
                    setPerGramPriceNum(num);
                    setLastUpdateTime(`${gold18.date || ''} - ${gold18.time || ''}`);
                    
                    // محاسبه تغییرات
                    setPrevPriceNum((prev) => {
                        if (typeof prev === 'number' && prev !== num) {
                            const diff = num - prev;
                            const pct = prev === 0 ? 0 : (diff / prev) * 100;
                            const sign = diff >= 0 ? '+' : '';
                            const pctFormatted = pct.toFixed(2);
                            setChangePct(`${sign}${pctFormatted}%`);
                            console.log(`Price changed: ${prev.toLocaleString()} → ${num.toLocaleString()} (${sign}${pctFormatted}%)`);
                        } else if (prev === null) {
                            setChangePct("");
                        }
                        return num;
                    });
                    
                    console.log(`✅ Gold price updated: ${num.toLocaleString()} IRR (${gold18.date} ${gold18.time})`);
                }
            } else {
                console.warn('Invalid data structure:', result);
            }
        } catch (error) {
            console.error('Error fetching prices:', error);
        }
    };

    useEffect(() => {
        isMountedRef.current = true;
        
        // دریافت اولیه قیمت
        fetchPrice();
        
        // تنظیم بازه 1 دقیقه‌ای
        const intervalMs = 60000;
        intervalRef.current = setInterval(fetchPrice, intervalMs);
        
        console.log(`Price update interval set to ${intervalMs / 1000} seconds`);
        
        return () => {
            isMountedRef.current = false;
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, []);

    // بقیه کدهای محاسباتی
    const toLatinDigits = (val) => {
        if (val == null) return '';
        const s = String(val);
        return s
            .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
            .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660));
    };

    const sanitizeNumber = (value) => {
        if (value == null) return "";
        const latin = toLatinDigits(value);
        const cleaned = String(latin).replace(/[^0-9.]/g, '');
        const parts = cleaned.split('.');
        return parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;
    };

    const formatThousands = (value) => {
        if (value === "" || value == null) return "";
        const num = Number(String(value).replace(/[^0-9.]/g, ''));
        if (!isFinite(num)) return value;
        return Math.round(num).toLocaleString('fa-IR');
    };

    const handleBuyRialChange = (e) => {
        const v = sanitizeNumber(e.target.value);
        setBuyPayRial(v);
        setBuyLastEdited('rial');
        const p = perGramPriceNum;
        if (typeof p === 'number' && isFinite(p) && v !== "") {
            const rial = Number(v);
            if (isFinite(rial)) {
                const mg = (rial / p) * 1000;
                setBuyMg(String(Math.max(0, mg.toFixed(3))));
            } else {
                setBuyMg("");
            }
        } else {
            setBuyMg("");
        }
    };

    const handleBuyMgChange = (e) => {
        const v = sanitizeNumber(e.target.value);
        setBuyMg(v);
        setBuyLastEdited('mg');
        const p = perGramPriceNum;
        if (typeof p === 'number' && isFinite(p) && v !== "") {
            const mg = Number(v);
            if (isFinite(mg)) {
                const rial = (mg / 1000) * p;
                setBuyPayRial(String(Math.max(0, Math.round(rial))));
            } else {
                setBuyPayRial("");
            }
        } else {
            setBuyPayRial("");
        }
    };

    const handleSellMgChange = (e) => {
        const v = sanitizeNumber(e.target.value);
        setSellMg(v);
        setSellLastEdited('mg');
        const p = perGramPriceNum;
        if (typeof p === 'number' && isFinite(p) && v !== "") {
            const mg = Number(v);
            if (isFinite(mg)) {
                const rial = (mg / 1000) * p;
                setSellReceiveRial(String(Math.max(0, Math.round(rial))));
            } else {
                setSellReceiveRial("");
            }
        } else {
            setSellReceiveRial("");
        }
    };

    const handleSellRialChange = (e) => {
        const v = sanitizeNumber(e.target.value);
        setSellReceiveRial(v);
        setSellLastEdited('rial');
        const p = perGramPriceNum;
        if (typeof p === 'number' && isFinite(p) && v !== "") {
            const rial = Number(v);
            if (isFinite(rial) && p !== 0) {
                const mg = (rial / p) * 1000;
                setSellMg(String(Math.max(0, mg.toFixed(3))));
            } else {
                setSellMg("");
            }
        } else {
            setSellMg("");
        }
    };

    useEffect(() => {
        const p = perGramPriceNum;
        if (typeof p !== 'number' || !isFinite(p)) return;

        if (buyLastEdited === 'rial' && buyPayRial !== "") {
            const rial = Number(buyPayRial);
            if (isFinite(rial)) {
                const mg = (rial / p) * 1000;
                setBuyMg(String(Math.max(0, mg.toFixed(3))));
            }
        } else if (buyLastEdited === 'mg' && buyMg !== "") {
            const mg = Number(buyMg);
            if (isFinite(mg)) {
                const rial = (mg / 1000) * p;
                setBuyPayRial(String(Math.max(0, Math.round(rial))));
            }
        }

        if (sellLastEdited === 'mg' && sellMg !== "") {
            const mg = Number(sellMg);
            if (isFinite(mg)) {
                const rial = (mg / 1000) * p;
                setSellReceiveRial(String(Math.max(0, Math.round(rial))));
            }
        } else if (sellLastEdited === 'rial' && sellReceiveRial !== "") {
            const rial = Number(sellReceiveRial);
            if (isFinite(rial) && p !== 0) {
                const mg = (rial / p) * 1000;
                setSellMg(String(Math.max(0, mg.toFixed(3))));
            }
        }
    }, [perGramPriceNum]);

    const handleBuyClick = () => {
        if (isLoggedIn) {
            router.push('/user');
        } else {
            router.push(routes.login);
        }
    };

    const handleSellClick = () => {
        if (isLoggedIn) {
            router.push('/user');
        } else {
            router.push(routes.login);
        }
    };

    return (
     <>
     <form className="backdrop-blur-xl bg-white/30 rounded-3xl shadow-lg border border-white/50 p-2 font-sans">
  {/* کارت قیمت طلا */}
  <div className="flex justify-between items-center p-4 rounded-2xl bg-white/40 backdrop-blur-sm m-1 shadow-sm">
    <div>
      <p className="text-xl font-semibold text-gray-800 tracking-tight">
        قیمت لحظه‌ای طلا
      </p>
      {lastUpdateTime && (
        <p className="text-xs text-gray-500 mt-1">
          بروزرسانی: {lastUpdateTime}
        </p>
      )}
    </div>
    <div className="text-left">
      <div className="flex items-center gap-2 justify-end">
        <p className="text-2xl font-bold text-gray-900 tracking-tight">
          {price} <span className="text-sm font-normal text-gray-600">تومان</span>
        </p>
        {changePct && (
          <span className={`text-sm font-semibold px-2 py-0.5 rounded-full ${changePct.startsWith('+') ? 'bg-green-100 text-green-600' : changePct.startsWith('-') ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-500'}`}>
            {changePct}
          </span>
        )}
      </div>
      <p className="text-sm text-gray-500 mt-1">
        1 گرم طلای 18 عیار
      </p>
    </div>
  </div>

  {/* تب‌های آیفونی */}
  <div className="mt-2 px-2">
    <div className="bg-white/40 backdrop-blur-md rounded-2xl p-1 flex gap-1">
      <button
        type="button"
        className={`flex-1 py-2 rounded-xl text-base font-medium transition-all duration-200 ${
          activeTab === 'buy'
            ? 'bg-white shadow-sm text-blue-600'
            : 'text-gray-600 hover:bg-white/30'
        }`}
        onClick={() => setActiveTab('buy')}
      >
        خرید
      </button>
      <button
        type="button"
        className={`flex-1 py-2 rounded-xl text-base font-medium transition-all duration-200 ${
          activeTab === 'sell'
            ? 'bg-white shadow-sm text-rose-500'
            : 'text-gray-600 hover:bg-white/30'
        }`}
        onClick={() => setActiveTab('sell')}
      >
        فروش
      </button>
    </div>

    {/* پنل خرید */}
    {activeTab === 'buy' && (
      <div className="mt-4 p-3 space-y-3 animate-fadeIn">
        <div className="bg-white/50 rounded-xl p-3 backdrop-blur-sm">
          <label className="text-xs text-gray-500 block mb-1">مقدار پرداختی</label>
          <input
            type="text"
            placeholder="۰ تومان"
            value={formatThousands(buyPayRial)}
            onChange={handleBuyRialChange}
            className="w-full bg-transparent text-lg font-medium text-gray-800 outline-none placeholder:text-gray-400"
          />
        </div>
        <div className="bg-white/50 rounded-xl p-3 backdrop-blur-sm">
          <label className="text-xs text-gray-500 block mb-1">مقدار طلا</label>
          <input
            type="text"
            placeholder="۰ میلی‌گرم"
            value={buyMg}
            onChange={handleBuyMgChange}
            className="w-full bg-transparent text-lg font-medium text-gray-800 outline-none placeholder:text-gray-400"
          />
        </div>
        <button
          type="button"
          onClick={handleBuyClick}
          className="w-full py-3 bg-blue-500 text-white rounded-xl font-semibold shadow-md active:scale-98 transition-transform"
        >
          خرید
        </button>
      </div>
    )}

    {/* پنل فروش */}
    {activeTab === 'sell' && (
      <div className="mt-4 p-3 space-y-3 animate-fadeIn">
        <div className="bg-white/50 rounded-xl p-3 backdrop-blur-sm">
          <label className="text-xs text-gray-500 block mb-1">مقدار طلا</label>
          <input
            type="text"
            placeholder="۰ میلی‌گرم"
            value={sellMg}
            onChange={handleSellMgChange}
            className="w-full bg-transparent text-lg font-medium text-gray-800 outline-none placeholder:text-gray-400"
          />
        </div>
        <div className="bg-white/50 rounded-xl p-3 backdrop-blur-sm">
          <label className="text-xs text-gray-500 block mb-1">مبلغ دریافتی</label>
          <input
            type="text"
            placeholder="۰ تومان"
            value={formatThousands(sellReceiveRial)}
            onChange={handleSellRialChange}
            className="w-full bg-transparent text-lg font-medium text-gray-800 outline-none placeholder:text-gray-400"
          />
        </div>
        <button
          type="button"
          onClick={handleSellClick}
          className="w-full py-3 bg-rose-500 text-white rounded-xl font-semibold shadow-md active:scale-98 transition-transform"
        >
          فروش
        </button>
      </div>
    )}
  </div>
</form>

<style jsx>{`
    @keyframes fadeIn {
        from {
            opacity: 0;
            transform: translateY(8px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
    .animate-fadeIn {
        animation: fadeIn 0.25s ease-out;
    }
    .active\\:scale-98:active {
        transform: scale(0.98);
    }
`}</style></>
    )
}

export default GoldPriceForm;