"use client";
import { useEffect, useState } from "react";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import { FaChartLine, FaInfoCircle } from "react-icons/fa";
import { BsCoin, BsArrowLeftRight } from "react-icons/bs";
import Input from "@/components/elements/form/input/input";
import { Button } from "@/components/elements/button/Button";
import API_CONFIG from "@/config/api";

export default function TradePage() {
    const [tabIndex, setTabIndex] = useState(0);
    const [goldAmount, setGoldAmount] = useState('');
    const [rialAmount, setRialAmount] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [goldPrice, setGoldPrice] = useState(null);
    const [priceChange, setPriceChange] = useState("");
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [userGoldBalance, setUserGoldBalance] = useState(null);
    
    const handleGoldAmountChange = (e) => {
        const value = e.target.value;
        setGoldAmount(value);
        
        if (value && !isNaN(value) && goldPrice) {
            const calculatedRial = parseFloat(value) * goldPrice;
            setRialAmount(calculatedRial.toString()); // Store as number string, not formatted
        } else {
            setRialAmount('');
        }
    };

    const validateTrade = () => {
        if (!goldAmount || parseFloat(goldAmount) <= 0) {
            alert('لطفاً مقدار طلا را وارد کنید');
            return false;
        }

        if (parseFloat(goldAmount) < 0.1) {
            alert('حداقل مقدار خرید/فروش 0.1 گرم است');
            return false;
        }

        // Validate rial amount
        const parsedRialAmount = parseFloat(rialAmount);
        
        if (!rialAmount || isNaN(parsedRialAmount) || parsedRialAmount <= 0) {
            alert('لطفاً مبلغ تومانی را وارد کنید');
            return false;
        }

        if (tabIndex === 1 && userGoldBalance !== null && parseFloat(goldAmount) > userGoldBalance) {
            alert(`موجودی طلای کافی ندارید. موجودی شما: ${userGoldBalance.toFixed(4)} گرم`);
            return false;
        }

        return true;
    };
    
    const handleRialAmountChange = (e) => {
        const value = e.target.value.replace(/,/g, '');
        setRialAmount(value);
        
        if (value && !isNaN(value) && goldPrice) {
            const calculatedGold = (parseFloat(value) / goldPrice).toFixed(4);
            setGoldAmount(calculatedGold);
        } else {
            setGoldAmount('');
        }
    };

    useEffect(() => {
        // read auth data
        const getCookie = (name) => {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop().split(';').shift();
            return null;
        };
        setToken(getCookie('userToken'));
        const uStr = localStorage.getItem('user');
        if (uStr) {
            try { setUser(JSON.parse(uStr)); } catch {}
        }
    }, []);

    useEffect(() => {
        // fetch live price
        let isMounted = true;
        const baseUrl = API_CONFIG.baseUrl || 'http://localhost:3000';
        let prev = null;

        const normalizePrice = (val) => {
            if (val == null) return NaN;
            const num = Number(String(val).replace(/[^0-9.-]/g, ''));
            return isFinite(num) ? num : NaN;
        };

        const fetchPrice = async () => {
            try {
                const res = await fetch(`${baseUrl}/gold-price/current`, { cache: 'no-store' });
                if (!res.ok) return;
                const data = await res.json();
                const priceRaw = data?.data?.price;
                const priceNum = normalizePrice(priceRaw);
                if (isMounted && isFinite(priceNum)) {
                    if (prev != null) {
                        const diff = priceNum - prev;
                        const pct = prev === 0 ? 0 : (diff / prev) * 100;
                        const sign = diff >= 0 ? '+' : '';
                        setPriceChange(`${sign}${pct.toFixed(2)}%`);
                    }
                    prev = priceNum;
                    setGoldPrice(priceNum);
                }
            } catch {}
        };

        fetchPrice();
        const id = setInterval(fetchPrice, 5000);
        return () => { isMounted = false; clearInterval(id); };
    }, []);

    useEffect(() => {
        // fetch user dashboard
        const fetchDashboard = async () => {
            if (!user?.id || !token) return;
            try {
                const res = await fetch(`/api/users/dashboard/${user.id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                const data = await res.json();
                if (res.ok && data && typeof data.goldBalance === 'number') {
                    setUserGoldBalance(data.goldBalance);
                }
            } catch {}
        };
        fetchDashboard();
    }, [user?.id, token]);
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        
        try {
            if (!user?.id || !token) {
                alert('خطا در احراز هویت. لطفاً دوباره وارد شوید.');
                return;
            }

            if (!validateTrade()) {
                return;
            }

            if (!goldPrice) {
                alert('قیمت طلا در حال بارگذاری است. لطفاً صبر کنید.');
                return;
            }

            const tradeData = {
                goldAmount: parseFloat(goldAmount),
                fiatAmount: parseFloat(rialAmount),
                goldPrice: goldPrice
            };
            
            console.log('Trade data being sent:', tradeData);

            // نمایش پیام تأیید
            const tradeType = tabIndex === 0 ? 'خرید' : 'فروش';
            const confirmMessage = `آیا مطمئن هستید که می‌خواهید ${tradeData.goldAmount} گرم طلا را ${tradeType} کنید؟`;
            
            if (!confirm(confirmMessage)) {
                return;
            }

            const endpoint = tabIndex === 0 ? 'buy-gold' : 'sell-gold';
            const res = await fetch(`/api/users/${user.id}/trade/${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(tradeData),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'خطا در انجام معامله');
            }

            // نمایش پیام موفقیت
            alert(data.message || (tabIndex === 0 ? 'خرید با موفقیت انجام شد' : 'فروش با موفقیت انجام شد'));
            
            // پاک کردن فرم
            setGoldAmount('');
            setRialAmount('');
            
            // به‌روزرسانی موجودی کاربر
            if (data.newGoldBalance !== undefined) {
                setUserGoldBalance(data.newGoldBalance);
            }

        } catch (error) {
            console.error('Trade error:', error);
            alert(error.message || 'خطا در انجام معامله');
        } finally {
            setIsProcessing(false);
        }
    };
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-1">خرید و فروش طلا</h1>
                <p className="text-slate-500">خرید و فروش آنلاین طلا با قیمت لحظه‌ای</p>
            </div>
            
            {/* Current price info */}
            <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#b47d27]/10 p-3 rounded-lg">
                            <BsCoin className="text-[#b47d27] text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">قیمت لحظه‌ای طلای 18 عیار</p>
                            <p className="text-xl font-bold">{goldPrice ? goldPrice.toLocaleString('fa-IR') : '-'} تومان</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <div className="bg-green-50 p-3 rounded-lg">
                            <FaChartLine className="text-green-500 text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">تغییرات امروز</p>
                            <p className="text-xl font-bold text-green-500">{priceChange}</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-50 p-3 rounded-lg">
                            <BsArrowLeftRight className="text-blue-500 text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">موجودی طلای شما</p>
                            <p className="text-xl font-bold">{userGoldBalance != null ? `${Number(userGoldBalance).toFixed(2)} گرم` : '-'}</p>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Trade form */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                <Tabs 
                    selectedIndex={tabIndex} 
                    onSelect={index => {
                        setTabIndex(index);
                        setGoldAmount('');
                        setRialAmount('');
                    }}
                    className="react-tabs"
                >
                    <TabList className="flex border-b mb-6">
                        <Tab className={`pb-2 px-4 text-lg font-bold cursor-pointer ${tabIndex === 0 ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}>
                            خرید طلا
                        </Tab>
                        <Tab className={`pb-2 px-4 text-lg font-bold cursor-pointer ${tabIndex === 1 ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}>
                            فروش طلا
                        </Tab>
                    </TabList>
                    
                    <TabPanel>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex items-center gap-2 text-sm">
                                <FaInfoCircle className="text-blue-500" />
                                <p>با خرید طلا، سرمایه خود را در برابر تورم و نوسانات ارزی حفظ کنید.</p>
                            </div>
                            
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
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            گرم
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">حداقل مقدار خرید: 0.1 گرم</p>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        مبلغ پرداختی (تومان)
                                    </label>
                                    <div className="relative">
                                        <Input 
                                            size="lg"
                                            placeholder="مبلغ را وارد کنید"
                                            value={rialAmount}
                                            onChange={handleRialAmountChange}
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            تومان
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-[#b47d27]/5 p-4 rounded-lg">
                                <div className="flex justify-between mb-2">
                                    <span className="text-slate-600">قیمت هر گرم طلای 18 عیار:</span>
                                    <span className="font-bold">{goldPrice ? goldPrice.toLocaleString('fa-IR') : '-'} تومان</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-slate-600">کارمزد معامله:</span>
                                    <span className="font-bold">0.5%</span>
                                </div>
                                <div className="flex justify-between pt-2 border-t">
                                    <span className="text-slate-600">مبلغ قابل پرداخت (شامل کارمزد):</span>
                                    <span className="font-bold">
                                        {rialAmount ? (parseFloat(rialAmount) * 1.005).toLocaleString('fa-IR') : '0'} تومان
                                    </span>
                                </div>
                            </div>
                            
                            <div className="flex justify-end">
                                <Button 
                                    classes="py-3 px-8 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                    disabled={!goldAmount || isProcessing}
                                >
                                    {isProcessing ? 'در حال پردازش...' : 'خرید طلا'}
                                </Button>
                            </div>
                        </form>
                    </TabPanel>
                    
                    <TabPanel>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex items-center gap-2 text-sm">
                                <FaInfoCircle className="text-blue-500" />
                                <p>فروش طلا با بهترین قیمت و واریز آنی به حساب شما.</p>
                            </div>
                            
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
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            گرم
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">
                                        موجودی شما: {userGoldBalance != null ? `${Number(userGoldBalance).toFixed(4)} گرم` : 'در حال بارگذاری...'}
                                    </p>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        مبلغ دریافتی (تومان)
                                    </label>
                                    <div className="relative">
                                        <Input 
                                            size="lg"
                                            placeholder="مبلغ را وارد کنید"
                                            value={rialAmount}
                                            onChange={handleRialAmountChange}
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            تومان
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-[#b47d27]/5 p-4 rounded-lg">
                                <div className="flex justify-between mb-2">
                                    <span className="text-slate-600">قیمت هر گرم طلای 18 عیار:</span>
                                    <span className="font-bold">{goldPrice ? goldPrice.toLocaleString('fa-IR') : '-'} تومان</span>
                                </div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-slate-600">کارمزد معامله:</span>
                                    <span className="font-bold">0.5%</span>
                                </div>
                                <div className="flex justify-between pt-2 border-t">
                                    <span className="text-slate-600">مبلغ قابل دریافت (کسر کارمزد):</span>
                                    <span className="font-bold">
                                        {rialAmount ? (parseFloat(rialAmount) * 0.995).toLocaleString('fa-IR') : '0'} تومان
                                    </span>
                                </div>
                            </div>
                            
                            <div className="flex justify-end">
                                <Button 
                                    classes="py-3 px-8 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                    disabled={!goldAmount || isProcessing}
                                >
                                    {isProcessing ? 'در حال پردازش...' : 'فروش طلا'}
                                </Button>
                            </div>
                        </form>
                    </TabPanel>
                </Tabs>
            </div>
        </div>
    );
}
