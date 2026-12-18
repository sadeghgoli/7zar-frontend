"use client";
import { useEffect, useState } from "react";
import { FaUser, FaIdCard, FaPhone, FaLock, FaCheck, FaCamera } from "react-icons/fa";
import Input from "@/components/elements/form/input/input";
import { Button } from "@/components/elements/button/Button";
import MeshImage from "@/components/elements/MeshImage";

export default function ProfilePage() {
    const [activeTab, setActiveTab] = useState('personal');
    const [isEditing, setIsEditing] = useState(false);
    const [userData, setUserData] = useState({});
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const formatDateInput = (iso) => {
        if (!iso) return '';
        const d = new Date(iso);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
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
                const res = await fetch(`/api/users/${user.id}`, { headers: { Authorization: `Bearer ${token}` } });
                const data = await res.json();
                if (!res.ok) throw new Error(data?.error || 'خطا در دریافت اطلاعات');
                setUserData({
                    id: data.id,
                    fullName: [data.firstName, data.lastName].filter(Boolean).join(' '),
                    firstName: data.firstName || '',
                    lastName: data.lastName || '',
                    nationalCode: data.nationalId || '',
                    phoneNumber: data.phone || '',
                    email: data.email || '',
                    birthDate: data.birthDate || '',
                    address: data.address || '',
                    postalCode: data.postalCode || '',
                    isKycVerified: data.isKycVerified,
                    kycLevel: data.kycLevel,
                    twoFactorEnabled: Boolean(data.twoFactorEnabled),
                });
            } catch (e) {
                setError(e.message);
            } finally {
                setLoading(false);
            }
        };
        run();
    }, [token, user?.id]);
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!token || !user?.id) return;
        try {
            const payload = {
                firstName: userData.firstName,
                lastName: userData.lastName,
                email: userData.email,
                nationalId: userData.nationalCode,
                birthDate: userData.birthDate ? new Date(userData.birthDate).toISOString() : undefined,
                address: userData.address,
                postalCode: userData.postalCode,
            };
            const res = await fetch(`/api/users/${user.id}`, {
                method: 'PATCH',
                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.error || 'خطا در ذخیره اطلاعات');
            setIsEditing(false);
        } catch (err) {
            alert(err.message);
        }
    };
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-1">پروفایل کاربری</h1>
                <p className="text-slate-500">مدیریت اطلاعات حساب کاربری</p>
            </div>
            
            {/* Profile tabs */}
            <div className="flex border-b">
                <button 
                    className={`pb-2 px-4 text-base font-bold ${activeTab === 'personal' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('personal')}
                >
                    اطلاعات شخصی
                </button>
                <button 
                    className={`pb-2 px-4 text-base font-bold ${activeTab === 'security' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('security')}
                >
                    امنیت و رمز عبور
                </button>
                <button 
                    className={`pb-2 px-4 text-base font-bold ${activeTab === 'verification' ? 'border-b-2 border-[#b47d27] text-[#b47d27]' : 'text-slate-400'}`}
                    onClick={() => setActiveTab('verification')}
                >
                    احراز هویت
                </button>
            </div>
            
            {activeTab === 'personal' && (
                <div className="bg-white rounded-xl p-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Profile image */}
                        <div className="md:w-1/4 flex flex-col items-center">
                            <div className="w-32 h-32 rounded-full bg-slate-100 overflow-hidden mb-4 relative">
                                <MeshImage 
                                    src="/img/avatars/placeholder.webp" 
                                    alt="User avatar" 
                                    width={128} 
                                    height={128}
                                />
                                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
                                    <div className="bg-white rounded-full p-2">
                                        <FaCamera className="text-slate-700" />
                                    </div>
                                </div>
                            </div>
                            <p className="font-bold text-lg">{userData.fullName || '-'}</p>
                            <p className="text-slate-500 text-sm">{userData.phoneNumber || '-'}</p>
                            
                            <div className="mt-4 w-full">
                                {userData.isKycVerified && (
                                    <div className="bg-green-50 p-3 rounded-lg flex items-center gap-2 text-green-600 mb-3">
                                        <FaCheck />
                                        <span>احراز هویت کامل</span>
                                    </div>
                                )}
                                <div className="bg-[#b47d27]/5 p-3 rounded-lg">
                                    <p className="text-sm font-bold mb-1">سطح کاربری: {userData.kycLevel || '-'}</p>
                                    <p className="text-xs text-slate-500">—</p>
                                </div>
                            </div>
                        </div>
                        
                        {/* Profile form */}
                        <div className="md:w-3/4">
                            <div className="flex justify-between items-center mb-6">
                                <h2 className="text-lg font-bold">اطلاعات شخصی</h2>
                                <Button 
                                    classes={`px-4 py-2 ${isEditing ? 'bg-slate-100 text-slate-700' : 'bg-[#b47d27] text-white'}`}
                                    onClick={() => setIsEditing(!isEditing)}
                                >
                                    {isEditing ? 'انصراف' : 'ویرایش اطلاعات'}
                                </Button>
                            </div>
                            
                            <form onSubmit={handleSubmit}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            نام و نام خانوادگی
                                        </label>
                                        <div className="relative">
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                                                <FaUser />
                                            </div>
                                            <Input 
                                                size="md"
                                                placeholder="نام و نام خانوادگی"
                                                value={userData.firstName + (userData.lastName ? ' ' + userData.lastName : '')}
                                                onChange={(e) => {
                                                    const parts = e.target.value.split(' ');
                                                    setUserData({...userData, firstName: parts[0] || '', lastName: parts.slice(1).join(' ') });
                                                }}
                                                disabled={!isEditing}
                                                classes="pr-10"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            کد ملی
                                        </label>
                                        <div className="relative">
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                                                <FaIdCard />
                                            </div>
                                            <Input 
                                                size="md"
                                                placeholder="کد ملی"
                                                value={userData.nationalCode}
                                                onChange={(e) => setUserData({...userData, nationalCode: e.target.value})}
                                                disabled={!isEditing}
                                                classes="pr-10"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            شماره تلفن همراه
                                        </label>
                                        <div className="relative">
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                                                <FaPhone />
                                            </div>
                                            <Input 
                                                size="md"
                                                placeholder="شماره تلفن همراه"
                                                value={userData.phoneNumber}
                                                onChange={(e) => setUserData({...userData, phoneNumber: e.target.value})}
                                                disabled={true} // شماره تلفن قابل ویرایش نیست
                                                classes="pr-10"
                                            />
                                        </div>
                                        <p className="text-xs text-slate-500 mt-1">برای تغییر شماره تلفن با پشتیبانی تماس بگیرید</p>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            ایمیل
                                        </label>
                                        <Input 
                                            size="md"
                                            placeholder="ایمیل"
                                            value={userData.email}
                                            onChange={(e) => setUserData({...userData, email: e.target.value})}
                                            disabled={!isEditing}
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            تاریخ تولد
                                        </label>
                                        <Input 
                                            size="md"
                                            type="date"
                                            placeholder="تاریخ تولد"
                                            value={formatDateInput(userData.birthDate)}
                                            onChange={(e) => setUserData({...userData, birthDate: e.target.value})}
                                            disabled={!isEditing}
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            کد پستی
                                        </label>
                                        <Input 
                                            size="md"
                                            placeholder="کد پستی"
                                            value={userData.postalCode}
                                            onChange={(e) => setUserData({...userData, postalCode: e.target.value})}
                                            disabled={!isEditing}
                                        />
                                    </div>
                                    
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            آدرس
                                        </label>
                                        <Input 
                                            size="md"
                                            placeholder="آدرس"
                                            value={userData.address}
                                            onChange={(e) => setUserData({...userData, address: e.target.value})}
                                            disabled={!isEditing}
                                        />
                                    </div>
                                </div>
                                
                                {isEditing && (
                                    <div className="flex justify-end">
                                        <Button 
                                            classes="px-6 py-2 bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                            type="submit"
                                        >
                                            ذخیره تغییرات
                                        </Button>
                                    </div>
                                )}
                            </form>
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'security' && (
                <div className="bg-white rounded-xl p-6">
                    <h2 className="text-lg font-bold mb-6">تغییر رمز عبور</h2>
                    
                    <form className="max-w-md">
                        <div className="space-y-4 mb-6">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    رمز عبور فعلی
                                </label>
                                <div className="relative">
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <FaLock />
                                    </div>
                                    <Input 
                                        size="md"
                                        type="password"
                                        placeholder="رمز عبور فعلی"
                                        classes="pr-10"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    رمز عبور جدید
                                </label>
                                <div className="relative">
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <FaLock />
                                    </div>
                                    <Input 
                                        size="md"
                                        type="password"
                                        placeholder="رمز عبور جدید"
                                        classes="pr-10"
                                    />
                                </div>
                                <p className="text-xs text-slate-500 mt-1">رمز عبور باید حداقل 8 کاراکتر و شامل حروف و اعداد باشد</p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    تکرار رمز عبور جدید
                                </label>
                                <div className="relative">
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                                        <FaLock />
                                    </div>
                                    <Input 
                                        size="md"
                                        type="password"
                                        placeholder="تکرار رمز عبور جدید"
                                        classes="pr-10"
                                    />
                                </div>
                            </div>
                        </div>
                        
                        <Button 
                            classes="px-6 py-2 bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                        >
                            تغییر رمز عبور
                        </Button>
                    </form>
                    
                    <hr className="my-8" />
                    
                    <h2 className="text-lg font-bold mb-6">تنظیمات امنیتی</h2>
                    
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <p className="font-medium">احراز هویت دو مرحله‌ای</p>
                                <p className="text-sm text-slate-500">افزایش امنیت حساب با تایید دو مرحله‌ای</p>
                            </div>
                            <div className="form-switch inline-block align-middle">
                                <input 
                                    type="checkbox" 
                                    name="2fa" 
                                    id="2fa" 
                                    className="form-switch-checkbox" 
                                    checked={Boolean(userData.twoFactorEnabled)}
                                    onChange={async (e) => {
                                        const next = e.target.checked;
                                        setUserData({ ...userData, twoFactorEnabled: next });
                                        if (!token || !user?.id) return;
                                        try {
                                            await fetch(`/api/users/${user.id}`, {
                                                method: 'PATCH',
                                                headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
                                                body: JSON.stringify({ twoFactorEnabled: next }),
                                            });
                                        } catch {}
                                    }}
                                />
                                <label className="form-switch-label" htmlFor="2fa"></label>
                            </div>
                        </div>
                        
                        <div className="flex items-center justify-between p-4 border rounded-lg">
                            <div>
                                <p className="font-medium">اعلان‌های امنیتی</p>
                                <p className="text-sm text-slate-500">دریافت اعلان برای ورود از دستگاه‌های جدید</p>
                            </div>
                            <div className="form-switch inline-block align-middle">
                                <input type="checkbox" name="notifications" id="notifications" className="form-switch-checkbox" defaultChecked />
                                <label className="form-switch-label" htmlFor="notifications"></label>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {activeTab === 'verification' && (
                <div className="bg-white rounded-xl p-6">
                    <h2 className="text-lg font-bold mb-6">احراز هویت</h2>
                    
                    <div className="space-y-6">
                        <div className="flex items-center p-4 border rounded-lg bg-green-50 border-green-100">
                            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-500 mr-4">
                                <FaCheck />
                            </div>
                            <div>
                                <p className="font-medium">احراز هویت کامل شده است</p>
                                <p className="text-sm text-slate-500">شما می‌توانید از تمامی امکانات سایت استفاده کنید</p>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center mb-4">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-500 mr-3">
                                        <FaCheck />
                                    </div>
                                    <h3 className="font-bold">تایید شماره موبایل</h3>
                                </div>
                                <p className="text-sm text-slate-500 mb-2">شماره موبایل شما تایید شده است</p>
                                <p className="text-sm font-medium">{userData.phoneNumber}</p>
                            </div>
                            
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center mb-4">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-500 mr-3">
                                        <FaCheck />
                                    </div>
                                    <h3 className="font-bold">تایید کد ملی</h3>
                                </div>
                                <p className="text-sm text-slate-500 mb-2">کد ملی شما تایید شده است</p>
                                <p className="text-sm font-medium">{userData.nationalCode}</p>
                            </div>
                            
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center mb-4">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-500 mr-3">
                                        <FaCheck />
                                    </div>
                                    <h3 className="font-bold">تایید مدارک هویتی</h3>
                                </div>
                                <p className="text-sm text-slate-500">مدارک هویتی شما تایید شده است</p>
                            </div>
                            
                            <div className="border rounded-lg p-4">
                                <div className="flex items-center mb-4">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center text-green-500 mr-3">
                                        <FaCheck />
                                    </div>
                                    <h3 className="font-bold">تایید آدرس</h3>
                                </div>
                                <p className="text-sm text-slate-500 mb-2">آدرس شما تایید شده است</p>
                                <p className="text-sm font-medium">{userData.address}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
