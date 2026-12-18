"use client";
import { useEffect, useState } from "react";
import { FaTruck, FaBox, FaMapMarkerAlt, FaInfoCircle, FaCoins, FaHistory, FaFileInvoice } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import Input from "@/components/elements/form/input/input";
import { Button } from "@/components/elements/button/Button";
import Link from "next/link";
import API_CONFIG from "@/config/api";

export default function PhysicalDeliveryPage() {
    const [activeTab, setActiveTab] = useState('new');
    const [deliveryType, setDeliveryType] = useState('gold-bar');
    const [goldAmount, setGoldAmount] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [goldPrice, setGoldPrice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Mock delivery options
    const deliveryOptions = [
        { id: 'gold-bar', name: 'شمش طلا', minAmount: 5, fee: 2 },
        { id: 'coin', name: 'سکه', minAmount: 8.133, fee: 3 },
        { id: 'jewelry', name: 'زیورآلات', minAmount: 10, fee: 5 },
    ];

    // Mock branches data
    const branches = [
        {
            id: 1,
            name: 'شعبه مرکزی تهران',
            address: 'تهران، خیابان ولیعصر، پلاک 123',
            phone: '021-12345678',
            hours: 'شنبه تا چهارشنبه: 8:00 - 18:00',
            services: ['تحویل طلا', 'خرید و فروش', 'مشاوره'],
            isMain: true,
            coordinates: { lat: 35.6892, lng: 51.3890 }
        },
        {
            id: 2,
            name: 'شعبه اصفهان',
            address: 'اصفهان، خیابان چهارباغ، پلاک 456',
            phone: '031-87654321',
            hours: 'شنبه تا چهارشنبه: 8:30 - 17:30',
            services: ['تحویل طلا', 'خرید و فروش'],
            isMain: false,
            coordinates: { lat: 32.6546, lng: 51.6680 }
        },
        {
            id: 3,
            name: 'شعبه شیراز',
            address: 'شیراز، خیابان زند، پلاک 789',
            phone: '071-11223344',
            hours: 'شنبه تا چهارشنبه: 9:00 - 17:00',
            services: ['تحویل طلا', 'مشاوره'],
            isMain: false,
            coordinates: { lat: 29.5918, lng: 52.5837 }
        },
        {
            id: 4,
            name: 'شعبه مشهد',
            address: 'مشهد، خیابان امام رضا، پلاک 321',
            phone: '051-55667788',
            hours: 'شنبه تا چهارشنبه: 8:00 - 18:00',
            services: ['تحویل طلا', 'خرید و فروش', 'مشاوره'],
            isMain: false,
            coordinates: { lat: 36.2605, lng: 59.6168 }
        }
    ];
    
    // Branch selection and modal state
    const [selectedBranch, setSelectedBranch] = useState(null);
    const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);

    // Mock products per branch (would come from API later)
    const branchIdToProducts = {
        1: [
            { id: 'p1', name: 'شمش 5 گرمی 24 عیار', price: 5, image: '/images/products/bar-5g.jpg', desc: 'کیفیت پریمیوم با هولوگرام' },
            { id: 'p2', name: 'سکه تمام بهار آزادی', price: 8.133, image: '/images/products/coin-full.jpg', desc: 'وزن استاندارد با بسته‌بندی' },
            { id: 'p3', name: 'گردنبند طلای 18 عیار', price: 10, image: '/images/products/jewelry-necklace.jpg', desc: 'طرح جدید 1404' },
        ],
        2: [
            { id: 'p4', name: 'شمش 10 گرمی 24 عیار', price: 10, image: '/images/products/bar-10g.jpg', desc: 'مناسب سرمایه‌گذاری' },
            { id: 'p5', name: 'نیم سکه بهار آزادی', price: 4.066, image: '/images/products/coin-half.jpg', desc: 'وزن استاندارد' },
        ],
        3: [
            { id: 'p6', name: 'سکه ربع', price: 2.033, image: '/images/products/coin-quarter.jpg', desc: 'پرفروش' },
            { id: 'p7', name: 'دستبند طلای 18 عیار', price: 7, image: '/images/products/jewelry-bracelet.jpg', desc: 'طرح کلاسیک' },
        ],
        4: [
            { id: 'p8', name: 'شمش 2.5 گرمی', price: 2.5, image: '/images/products/bar-2-5g.jpg', desc: 'مقرون‌به‌صرفه' },
        ],
    };

    const handleOpenBranch = (branch) => {
        setSelectedBranch(branch);
        setIsBranchModalOpen(true);
    };

    const closeBranchModal = () => {
        setIsBranchModalOpen(false);
    };
    
    // Previous deliveries (replace with server data when endpoint is ready)
    const [previousDeliveries, setPreviousDeliveries] = useState([]);

    const formatNumber = (num) => {
        try { return new Intl.NumberFormat('fa-IR').format(num); } catch { return String(num); }
    };
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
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

    useEffect(() => {
        const run = async () => {
            if (!token || !user?.id) return;
            setLoading(true);
            try {
                const res = await fetch(`/api/users/dashboard/${user.id}`, {
                    headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data?.error || 'خطا در دریافت اطلاعات');
                setDashboard(data);
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };
        run();
    }, [token, user?.id]);

    useEffect(() => {
        const baseUrl = API_CONFIG.baseUrl || 'http://localhost:3000';
        const fetchPrice = async () => {
            try {
                const res = await fetch(`${baseUrl}/gold-price/current`, { cache: 'no-store' });
                if (!res.ok) return;
                const data = await res.json();
                const raw = data?.data?.price;
                const num = Number(String(raw).replace(/[^0-9.-]/g, ''));
                if (isFinite(num)) setGoldPrice(num);
            } catch {}
        };
        fetchPrice();
    }, []);
    
    // Get selected delivery option
    const selectedOption = deliveryOptions.find(option => option.id === deliveryType);
    
    // Calculate fees
    const calculateFees = () => {
        if (!goldAmount || isNaN(goldAmount) || !selectedOption) return { fee: 0, total: 0 };
        
        const amount = parseFloat(goldAmount);
        const feeGrams = (amount * selectedOption.fee) / 100;
        
        return {
            fee: feeGrams,
            total: amount + feeGrams
        };
    };
    
    const fees = calculateFees();
    
    const handleSubmit = (e) => {
        e.preventDefault();
        setIsProcessing(true);
        
        // در اینجا منطق ارسال درخواست به سرور قرار می‌گیرد
        
        setTimeout(() => {
            setIsProcessing(false);
            // نمایش پیام موفقیت
            alert('درخواست تحویل فیزیکی با موفقیت ثبت شد');
            setGoldAmount('');
        }, 1500);
    };
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-1">تحویل فیزیکی طلا</h1>
                <p className="text-slate-500">دریافت طلای خود به صورت فیزیکی</p>
            </div>
            
            {/* Gold balance */}
            <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                <div className="flex flex-col md:flex-row justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-[#b47d27]/10 p-3 rounded-lg">
                            <BsCoin className="text-[#b47d27] text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">موجودی طلای شما</p>
                            <p className="text-xl font-bold">{dashboard?.goldBalance != null ? `${Number(dashboard.goldBalance).toFixed(2)} گرم` : '-'}</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                        <div className="bg-[#b47d27]/10 p-3 rounded-lg">
                            <FaCoins className="text-[#b47d27] text-2xl" />
                        </div>
                        <div>
                            <p className="text-slate-500 text-sm">ارزش تقریبی</p>
                            <p className="text-xl font-bold">{dashboard?.goldBalance != null && goldPrice ? `${formatNumber(Math.round(Number(dashboard.goldBalance) * Number(goldPrice)))} تومان` : '-'}</p>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Delivery tabs */}
            <div className="flex border-b">
                <button 
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'new' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('new')}
                >
                    درخواست جدید
                </button>
                <button 
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'branches' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('branches')}
                >
                    لیست شعب
                </button>
                <button 
                    className={`pb-2 px-4 text-lg font-bold ${activeTab === 'history' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('history')}
                >
                    تاریخچه درخواست‌ها
                </button>
            </div>
            
            {activeTab === 'new' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Form section */}
                    <div className="lg:col-span-2">
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <FaTruck className="text-[#b47d27]" />
                                درخواست تحویل فیزیکی
                            </h2>
                            
                            <form onSubmit={handleSubmit} className="space-y-6">
                                {/* Info box */}
                                <div className="bg-blue-50 text-blue-700 p-4 rounded-lg flex items-start gap-2 text-sm">
                                    <FaInfoCircle className="mt-1" />
                                    <div>
                                        <p className="font-bold mb-1">نکات مهم:</p>
                                        <ul className="list-disc list-inside space-y-1">
                                            <li>حداقل مقدار برای تحویل فیزیکی بسته به نوع محصول متفاوت است.</li>
                                            <li>هزینه ساخت و ارسال به صورت درصدی از طلای شما محاسبه می‌شود.</li>
                                            <li>زمان تحویل بین 3 تا 7 روز کاری است.</li>
                                        </ul>
                                    </div>
                                </div>
                                
                                {/* Delivery type */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        نوع تحویل
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                        {deliveryOptions.map((option) => (
                                            <div 
                                                key={option.id}
                                                className={`border rounded-lg p-3 cursor-pointer ${
                                                    deliveryType === option.id 
                                                        ? 'border-[#b47d27] bg-[#b47d27]/5' 
                                                        : 'border-slate-200 hover:border-slate-300'
                                                }`}
                                                onClick={() => setDeliveryType(option.id)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                                                        deliveryType === option.id ? 'border-[#b47d27]' : 'border-slate-300'
                                                    }`}>
                                                        {deliveryType === option.id && (
                                                            <div className="w-3 h-3 rounded-full bg-[#b47d27]"></div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{option.name}</p>
                                                        <p className="text-slate-500 text-xs">حداقل {option.minAmount} گرم</p>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                
                                {/* Gold amount */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        مقدار طلا (گرم)
                                    </label>
                                    <div className="relative">
                                        <Input 
                                            size="lg"
                                            placeholder="مقدار طلا را وارد کنید"
                                            value={goldAmount}
                                            onChange={(e) => setGoldAmount(e.target.value)}
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            گرم
                                        </div>
                                    </div>
                                    <p className="mt-1 text-xs text-slate-500">
                                        حداقل مقدار برای {selectedOption?.name}: {selectedOption?.minAmount} گرم
                                    </p>
                                </div>
                                
                                {/* Delivery address */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        آدرس تحویل
                                    </label>
                                    <div className="relative">
                                        <div className="absolute right-3 top-3 text-slate-400">
                                            <FaMapMarkerAlt />
                                        </div>
                                        <textarea 
                                            className="w-full border border-slate-300 rounded-lg p-2 pr-10 min-h-[100px]"
                                            placeholder="آدرس دقیق خود را وارد کنید"
                                        ></textarea>
                                    </div>
                                </div>
                                
                                {/* Fee calculation */}
                                {goldAmount && !isNaN(goldAmount) && parseFloat(goldAmount) > 0 && (
                                    <div className="bg-[#b47d27]/5 p-4 rounded-lg">
                                        <h3 className="font-bold mb-3">محاسبه هزینه‌ها:</h3>
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span>مقدار طلای درخواستی:</span>
                                                <span className="font-bold">{goldAmount} گرم</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span>هزینه ساخت و ارسال ({selectedOption?.fee}%):</span>
                                                <span className="font-bold">{fees.fee.toFixed(3)} گرم</span>
                                            </div>
                                            <div className="flex justify-between pt-2 border-t">
                                                <span>کل طلای مورد نیاز:</span>
                                                <span className="font-bold">{fees.total.toFixed(3)} گرم</span>
                                            </div>
                                            
                                            {dashboard?.goldBalance != null && fees.total > Number(dashboard.goldBalance) && (
                                                <div className="bg-red-50 text-red-600 p-2 rounded mt-2 text-sm">
                                                    موجودی طلای شما کافی نیست.
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                                
                                {/* Submit button */}
                                <div className="flex justify-end">
                                    <Button 
                                        classes="py-3 px-8 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                        disabled={!goldAmount || isNaN(goldAmount) || parseFloat(goldAmount) < selectedOption?.minAmount || fees.total > Number(dashboard?.goldBalance || 0) || isProcessing}
                                    >
                                        {isProcessing ? 'در حال پردازش...' : 'ثبت درخواست'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                    
                    {/* Info section */}
                    <div>
                        <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                                <FaBox className="text-slate-400" />
                                راهنمای تحویل فیزیکی
                            </h2>
                            
                            <div className="space-y-4">
                                <div className="border-b pb-4">
                                    <h3 className="font-bold mb-2">شمش طلا</h3>
                                    <p className="text-slate-600 text-sm">شمش‌های استاندارد با عیار 24 در وزن‌های مختلف</p>
                                    <div className="flex justify-between mt-2 text-sm">
                                        <span>حداقل مقدار:</span>
                                        <span className="font-bold">5 گرم</span>
                                    </div>
                                    <div className="flex justify-between mt-1 text-sm">
                                        <span>هزینه ساخت و ارسال:</span>
                                        <span className="font-bold">2%</span>
                                    </div>
                                </div>
                                
                                <div className="border-b pb-4">
                                    <h3 className="font-bold mb-2">سکه</h3>
                                    <p className="text-slate-600 text-sm">سکه تمام بهار آزادی با وزن استاندارد</p>
                                    <div className="flex justify-between mt-2 text-sm">
                                        <span>حداقل مقدار:</span>
                                        <span className="font-bold">8.133 گرم</span>
                                    </div>
                                    <div className="flex justify-between mt-1 text-sm">
                                        <span>هزینه ساخت و ارسال:</span>
                                        <span className="font-bold">3%</span>
                                    </div>
                                </div>
                                
                                <div>
                                    <h3 className="font-bold mb-2">زیورآلات</h3>
                                    <p className="text-slate-600 text-sm">زیورآلات طلا با طرح‌های متنوع و عیار 18</p>
                                    <div className="flex justify-between mt-2 text-sm">
                                        <span>حداقل مقدار:</span>
                                        <span className="font-bold">10 گرم</span>
                                    </div>
                                    <div className="flex justify-between mt-1 text-sm">
                                        <span>هزینه ساخت و ارسال:</span>
                                        <span className="font-bold">5%</span>
                                    </div>
                                </div>
                                
                                <div className="bg-slate-50 p-3 rounded-lg mt-4 text-sm">
                                    <p className="font-bold mb-1">توجه:</p>
                                    <p className="text-slate-600">تحویل فیزیکی پس از احراز هویت کامل امکان‌پذیر است.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'branches' && (
                <div className="space-y-6">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-[#b47d27] to-[#d4af37] text-white rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-2">
                            <FaMapMarkerAlt className="text-2xl" />
                            <h2 className="text-2xl font-bold">شعب ما</h2>
                        </div>
                        <p className="text-white/90">شعب ما در سراسر کشور آماده خدمت‌رسانی به شما هستند</p>
                    </div>

                    {/* Branches Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {branches.map((branch) => (
                            <div key={branch.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer" onClick={() => handleOpenBranch(branch)}>
                                {/* Branch Header */}
                                <div className="bg-slate-50 p-4 border-b">
                                    <div className="flex items-center justify-between mb-2">
                                        <h3 className="font-bold text-lg text-slate-800">{branch.name}</h3>
                                        {branch.isMain && (
                                            <span className="bg-[#b47d27] text-white text-xs px-2 py-1 rounded-full font-medium">
                                                مرکزی
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-600">
                                        <FaMapMarkerAlt className="text-sm" />
                                        <span className="text-sm">{branch.address}</span>
                                    </div>
                                </div>

                                {/* Branch Details */}
                                <div className="p-4 space-y-3">
                                    {/* Phone */}
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                            <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-500">تلفن</p>
                                            <p className="font-medium text-slate-800">{branch.phone}</p>
                                        </div>
                                    </div>

                                    {/* Hours */}
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                            <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-500">ساعات کاری</p>
                                            <p className="font-medium text-slate-800 text-sm">{branch.hours}</p>
                                        </div>
                                    </div>

                                    {/* Services */}
                                    <div>
                                        <p className="text-xs text-slate-500 mb-2">خدمات ارائه شده</p>
                                        <div className="flex flex-wrap gap-1">
                                            {branch.services.map((service, index) => (
                                                <span key={index} className="bg-[#b47d27]/10 text-[#b47d27] text-xs px-2 py-1 rounded-full">
                                                    {service}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Branch Actions */}
                                <div className="bg-slate-50 p-4 border-t">
                                    <div className="flex gap-2">
                                        <button className="flex-1 bg-[#b47d27] text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-[#a06c1e] transition-colors">
                                            تماس
                                        </button>
                                        <button className="flex-1 bg-white border border-[#b47d27] text-[#b47d27] py-2 px-3 rounded-lg text-sm font-medium hover:bg-[#b47d27]/5 transition-colors">
                                            مسیریابی
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Map Section */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-[#b47d27]/10 rounded-full flex items-center justify-center">
                                <svg className="w-5 h-5 text-[#b47d27]" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">نقشه شعب</h3>
                                <p className="text-slate-600 text-sm">{selectedBranch ? `موقعیت ${selectedBranch.name}` : 'موقعیت شعب ما در نقشه'}</p>
                            </div>
                        </div>
                        
                        {/* Mock Map Placeholder or Selected Branch */}
                        <div className="bg-slate-100 rounded-lg h-64 flex items-center justify-center">
                            {selectedBranch ? (
                                <div className="text-center">
                                    <div className="flex items-center justify-center gap-2 mb-2 text-slate-700">
                                        <FaMapMarkerAlt />
                                        <span className="font-bold">{selectedBranch.name}</span>
                                    </div>
                                    <p className="text-slate-600 text-sm mb-2">{selectedBranch.address}</p>
                                    <p className="text-slate-500 text-xs mb-4">مختصات: {selectedBranch.coordinates.lat}, {selectedBranch.coordinates.lng}</p>
                                    <a className="inline-block bg-[#b47d27] text-white px-4 py-2 rounded-lg text-sm hover:bg-[#a06c1e]" href={`https://www.google.com/maps?q=${selectedBranch.coordinates.lat},${selectedBranch.coordinates.lng}`} target="_blank" rel="noopener noreferrer">
                                        مسیریابی در نقشه
                                    </a>
                                </div>
                            ) : (
                                <div className="text-center text-slate-500">
                                    <svg className="w-12 h-12 mx-auto mb-2 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                                    </svg>
                                    <p className="text-sm">برای مشاهده موقعیت، یک شعبه را انتخاب کنید</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div className="bg-gradient-to-r from-slate-50 to-slate-100 rounded-xl p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="text-center">
                                <div className="w-12 h-12 bg-[#b47d27] text-white rounded-full flex items-center justify-center mx-auto mb-3">
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                                        <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                                    </svg>
                                </div>
                                <h4 className="font-bold text-slate-800 mb-1">ایمیل</h4>
                                <p className="text-slate-600 text-sm">info@7zar.ir</p>
                            </div>
                            
                            <div className="text-center">
                                <div className="w-12 h-12 bg-[#b47d27] text-white rounded-full flex items-center justify-center mx-auto mb-3">
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                        <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                    </svg>
                                </div>
                                <h4 className="font-bold text-slate-800 mb-1">تلفن مرکزی</h4>
                                <p className="text-slate-600 text-sm">021-12345678</p>
                            </div>
                            
                            <div className="text-center">
                                <div className="w-12 h-12 bg-[#b47d27] text-white rounded-full flex items-center justify-center mx-auto mb-3">
                                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-2 0c0 .993-.241 1.929-.668 2.754l-1.524-1.525a3.997 3.997 0 00.078-2.183l1.562-1.562C14.759 8.241 15.5 9.057 15.5 10zM9.5 10a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <h4 className="font-bold text-slate-800 mb-1">پشتیبانی 24/7</h4>
                                <p className="text-slate-600 text-sm">0912-345-6789</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'history' && (
                <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                        <FaHistory className="text-slate-400" />
                        تاریخچه درخواست‌های تحویل فیزیکی
                    </h2>
                    
                    {previousDeliveries.length > 0 ? (
                        <div className="space-y-6">
                            {previousDeliveries.map((delivery) => (
                                <div key={delivery.id} className="border rounded-lg overflow-hidden">
                                    <div className="bg-slate-50 p-4 flex justify-between items-center">
                                        <div className="flex items-center gap-2">
                                            <FaFileInvoice className="text-slate-400" />
                                            <span className="font-bold">درخواست #{delivery.trackingCode}</span>
                                        </div>
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs ${
                                            delivery.status === 'delivered' ? 'bg-green-50 text-green-600' : 'bg-amber-50 text-amber-600'
                                        }`}>
                                            {delivery.status === 'delivered' ? 'تحویل شده' : 'در حال پردازش'}
                                        </span>
                                    </div>
                                    <div className="p-4">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div>
                                                <p className="text-sm text-slate-500">نوع محصول</p>
                                                <p className="font-medium">
                                                    {delivery.type === 'gold-bar' ? 'شمش طلا' : 
                                                     delivery.type === 'coin' ? 'سکه' : 'زیورآلات'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-500">مقدار</p>
                                                <p className="font-medium">{delivery.amount} گرم</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-slate-500">تاریخ درخواست</p>
                                                <p className="font-medium">{delivery.date}</p>
                                            </div>
                                            
                                            {delivery.status === 'delivered' && (
                                                <div>
                                                    <p className="text-sm text-slate-500">تاریخ تحویل</p>
                                                    <p className="font-medium">{delivery.deliveryDate}</p>
                                                </div>
                                            )}
                                        </div>
                                        
                                        <div className="mt-4 flex justify-end">
                                            <button className="text-[#b47d27] hover:underline text-sm">
                                                مشاهده جزئیات
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-slate-500">
                            <p>هیچ درخواست تحویل فیزیکی ثبت نشده است.</p>
                        </div>
                    )}
                </div>
            )}
            {/* Branch Products Modal */}
            {isBranchModalOpen && selectedBranch && (
                <div className="fixed inset-0 z-50">
                    <div className="absolute inset-0 bg-black/40" onClick={closeBranchModal}></div>
                    <div className="absolute inset-0 flex items-center justify-center p-4">
                        <div className="w-full max-w-4xl bg-white rounded-2xl shadow-xl overflow-hidden">
                            {/* Modal header */}
                            <div className="flex items-center justify-between p-4 border-b">
                                <div className="flex items-center gap-2">
                                    <div className="w-9 h-9 rounded-full bg-[#b47d27]/10 flex items-center justify-center">
                                        <FaMapMarkerAlt className="text-[#b47d27]" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold">{selectedBranch.name}</h3>
                                        <p className="text-xs text-slate-500">{selectedBranch.address}</p>
                                    </div>
                                </div>
                                <button onClick={closeBranchModal} className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center">
                                    <svg className="w-4 h-4 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>

                            {/* Modal banner (below header, above products) */}
                            <div className="relative h-40 bg-slate-200">
                                <img 
                                    src={`/images/branches/banner-${selectedBranch.id}.jpg`} 
                                    alt={selectedBranch.name}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/20"></div>
                                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-white text-sm opacity-90">ویترین</p>
                                        <h3 className="text-white text-lg font-bold">{selectedBranch.name}</h3>
                                    </div>
                                    {selectedBranch.isMain && (
                                        <span className="bg-white/90 text-[#b47d27] text-xs px-2 py-1 rounded-full font-medium">
                                            مرکزی
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Modal content */}
                            <div className="p-4">
                                <h4 className="font-bold mb-3">محصولات ویترین شعبه</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {(branchIdToProducts[selectedBranch.id] || []).map((p) => (
                                        <div key={p.id} className="border rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                                            <div className="aspect-video bg-slate-100">
                                                <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="p-3 space-y-1">
                                                <p className="font-medium text-slate-800">{p.name}</p>
                                                <p className="text-xs text-slate-500">{p.desc}</p>
                                                <div className="flex items-center justify-between pt-2">
                                                    <span className="text-sm text-slate-600">وزن تقریبی</span>
                                                    <span className="font-bold">{p.price} گرم</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Modal footer */}
                                <div className="flex items-center justify-between mt-6">
                                    <a className="text-[#b47d27] hover:underline text-sm" href={`https://www.google.com/maps?q=${selectedBranch.coordinates.lat},${selectedBranch.coordinates.lng}`} target="_blank" rel="noopener noreferrer">
                                        مشاهده روی نقشه
                                    </a>
                                    <button onClick={closeBranchModal} className="px-4 py-2 rounded-lg bg-[#b47d27] text-white hover:bg-[#a06c1e]">
                                        بستن
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
