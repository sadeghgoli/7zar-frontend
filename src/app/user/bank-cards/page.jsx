"use client";
import { useEffect, useState } from "react";
import { FaCreditCard, FaPlus, FaTrash, FaCheck, FaInfoCircle, FaLock } from "react-icons/fa";
import Input from "@/components/elements/form/input/input";
import { Button } from "@/components/elements/button/Button";
import API_CONFIG from "@/config/api";

export default function BankCardsPage() {
    const [showAddCardForm, setShowAddCardForm] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [deleteConfirmation, setDeleteConfirmation] = useState(null);
    const [token, setToken] = useState(null);
    const [user, setUser] = useState(null);
    
    // Form states
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [bankName, setBankName] = useState('');
    const [isDefault, setIsDefault] = useState(false);
    
    const [bankCards, setBankCards] = useState([]);
    
    // Bank options
    const bankOptions = [
        { id: 'mellat', name: 'بانک ملت' },
        { id: 'melli', name: 'بانک ملی' },
        { id: 'saderat', name: 'بانک صادرات' },
        { id: 'sepah', name: 'بانک سپه' },
        { id: 'tejarat', name: 'بانک تجارت' },
        { id: 'saman', name: 'بانک سامان' },
        { id: 'pasargad', name: 'بانک پاسارگاد' },
        { id: 'parsian', name: 'بانک پارسیان' },
    ];
    
    const handleAddCard = async (e) => {
        e.preventDefault();
        if (!user?.id || !token) return;
        setIsProcessing(true);
        try {
            const res = await fetch(`/api/users/${user.id}/bank-cards`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    cardNumber: cardNumber.replace(/-/g, ''),
                    bankName,
                    cardHolderName: cardHolder,
                    isDefault,
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.error || data?.message || 'خطا در ثبت کارت');
            await fetchCards();
            setCardNumber('');
            setCardHolder('');
            setBankName('');
            setIsDefault(false);
            setShowAddCardForm(false);
        } catch (err) {
            console.error(err);
            alert(err.message);
        } finally {
            setIsProcessing(false);
        }
    };
    
    const handleDeleteCard = async (id) => {
        setDeleteConfirmation(null);
        if (!user?.id || !token) return;
        try {
            const res = await fetch(`/api/users/${user.id}/bank-cards/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data?.error || data?.message || 'خطا در حذف کارت');
            await fetchCards();
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    };
    
    const handleSetDefaultCard = async (id) => {
        if (!user?.id || !token) return;
        try {
            const res = await fetch(`/api/users/${user.id}/bank-cards/${id}/default`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.error || data?.message || 'خطا در تنظیم پیش‌فرض');
            await fetchCards();
        } catch (err) {
            console.error(err);
            alert(err.message);
        }
    };
    
    // Format card number with dashes
    const formatCardNumber = (value) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = matches && matches[0] || '';
        const parts = [];
        
        for (let i = 0; i < match.length; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        
        if (parts.length) {
            return parts.join('-');
        } else {
            return value;
        }
    };

    // Auth and fetch utilities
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

    const fetchCards = async () => {
        if (!user?.id || !token) return;
        try {
            const res = await fetch(`/api/users/${user.id}/bank-cards`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data?.error || 'خطا در دریافت کارت‌ها');
            // map server fields to UI fields
            const mapped = (data || []).map((c) => ({
                id: c.id,
                bank: c.bankName,
                cardNumber: (c.cardNumber || '').replace(/(\d{4})(?=\d)/g, '$1-'),
                owner: c.cardHolderName,
                isDefault: c.isDefault,
            }));
            setBankCards(mapped);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => { fetchCards(); }, [user?.id, token]);
    
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold mb-1">کارت‌های بانکی</h1>
                <p className="text-slate-500">مدیریت کارت‌های بانکی برای واریز و برداشت</p>
            </div>
            
            {/* Info box */}
            <div className="bg-blue-50 text-blue-700 p-4 rounded-lg flex items-start gap-2 text-sm">
                <FaInfoCircle className="mt-1" />
                <div>
                    <p className="font-bold mb-1">نکات مهم:</p>
                    <ul className="list-disc list-inside space-y-1">
                        <li>کارت بانکی باید به نام صاحب حساب کاربری باشد.</li>
                        <li>حداکثر 5 کارت بانکی می‌توانید ثبت کنید.</li>
                        <li>برای برداشت وجه، حتماً باید یک کارت بانکی ثبت کرده باشید.</li>
                    </ul>
                </div>
            </div>
            
            {/* Bank cards list */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                    <h2 className="text-lg font-bold flex items-center gap-2">
                        <FaCreditCard className="text-slate-400" />
                        کارت‌های بانکی شما
                    </h2>
                    
                    {!showAddCardForm && bankCards.length < 5 && (
                        <Button 
                            classes="py-2 px-4 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all flex items-center gap-2"
                            onClick={() => setShowAddCardForm(true)}
                        >
                            <FaPlus />
                            افزودن کارت جدید
                        </Button>
                    )}
                </div>
                
                {/* Add card form */}
                {showAddCardForm && (
                    <div className="mb-8 border rounded-lg p-4 bg-slate-50">
                        <h3 className="font-bold mb-4">افزودن کارت بانکی جدید</h3>
                        
                        <form onSubmit={handleAddCard} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        شماره کارت
                                    </label>
                                    <div className="relative">
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            <FaCreditCard />
                                        </div>
                                        <Input 
                                            size="md"
                                            placeholder="شماره 16 رقمی کارت"
                                            value={cardNumber}
                                            onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                                            classes="pr-10 text-center"
                                            maxLength={19}
                                        />
                                    </div>
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        نام صاحب کارت
                                    </label>
                                    <Input 
                                        size="md"
                                        placeholder="نام و نام خانوادگی صاحب کارت"
                                        value={cardHolder}
                                        onChange={(e) => setCardHolder(e.target.value)}
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        نام بانک
                                    </label>
                                    <select 
                                        className="w-full border border-slate-300 rounded-lg p-2"
                                        value={bankName}
                                        onChange={(e) => setBankName(e.target.value)}
                                    >
                                        <option value="">انتخاب کنید</option>
                                        {bankOptions.map(bank => (
                                            <option key={bank.id} value={bank.name}>{bank.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            
                            <div className="flex items-center">
                                <input 
                                    type="checkbox" 
                                    id="default-card" 
                                    className="w-4 h-4 text-[#b47d27] border-slate-300 rounded"
                                    checked={isDefault}
                                    onChange={(e) => setIsDefault(e.target.checked)}
                                />
                                <label htmlFor="default-card" className="mr-2 text-sm text-slate-700">
                                    تنظیم به عنوان کارت پیش‌فرض
                                </label>
                            </div>
                            
                            <div className="flex justify-end gap-2">
                                <Button 
                                    type="button"
                                    classes="py-2 px-4 font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-all"
                                    onClick={() => setShowAddCardForm(false)}
                                >
                                    انصراف
                                </Button>
                                <Button 
                                    type="submit"
                                    classes="py-2 px-4 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                    disabled={!cardNumber || !cardHolder || !bankName || isProcessing}
                                >
                                    {isProcessing ? 'در حال پردازش...' : 'افزودن کارت'}
                                </Button>
                            </div>
                        </form>
                    </div>
                )}
                
                {/* Cards list */}
                {bankCards.length > 0 ? (
                    <div className="space-y-4">
                        {bankCards.map((card) => (
                            <div key={card.id} className="border rounded-lg p-4 hover:border-slate-300 transition-all">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="bg-slate-100 p-3 rounded-lg">
                                            <FaCreditCard className="text-slate-500 text-xl" />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-bold">{card.bank}</p>
                                                {card.isDefault && (
                                                    <span className="bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded">
                                                        پیش‌فرض
                                                    </span>
                                                )}
                                            </div>
                                            <p className="text-slate-500 mt-1">{card.cardNumber}</p>
                                            <p className="text-sm text-slate-500 mt-1">به نام: {card.owner}</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2">
                                        {!card.isDefault && (
                                            <button 
                                                className="py-2 px-3 text-sm border border-blue-500 text-blue-500 rounded hover:bg-blue-50 transition-all flex items-center gap-1"
                                                onClick={() => handleSetDefaultCard(card.id)}
                                            >
                                                <FaCheck />
                                                تنظیم پیش‌فرض
                                            </button>
                                        )}
                                        
                                        {deleteConfirmation === card.id ? (
                                            <div className="flex gap-2">
                                                <button 
                                                    className="py-2 px-3 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-all"
                                                    onClick={() => handleDeleteCard(card.id)}
                                                >
                                                    تایید حذف
                                                </button>
                                                <button 
                                                    className="py-2 px-3 text-sm border border-slate-300 text-slate-700 rounded hover:bg-slate-50 transition-all"
                                                    onClick={() => setDeleteConfirmation(null)}
                                                >
                                                    انصراف
                                                </button>
                                            </div>
                                        ) : (
                                            <button 
                                                className="py-2 px-3 text-sm border border-red-500 text-red-500 rounded hover:bg-red-50 transition-all flex items-center gap-1"
                                                onClick={() => setDeleteConfirmation(card.id)}
                                                disabled={card.isDefault}
                                                title={card.isDefault ? 'کارت پیش‌فرض را نمی‌توان حذف کرد' : ''}
                                            >
                                                <FaTrash />
                                                حذف
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8 text-slate-500">
                        <FaCreditCard className="text-5xl mx-auto mb-4 text-slate-300" />
                        <p>هیچ کارت بانکی ثبت نشده است.</p>
                        <Button 
                            classes="py-2 px-4 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all mt-4"
                            onClick={() => setShowAddCardForm(true)}
                        >
                            افزودن کارت جدید
                        </Button>
                    </div>
                )}
            </div>
            
            {/* Security info */}
            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                <div className="flex items-start gap-3">
                    <div className="bg-slate-100 p-3 rounded-lg">
                        <FaLock className="text-slate-500" />
                    </div>
                    <div>
                        <h3 className="font-bold mb-2">امنیت اطلاعات بانکی</h3>
                        <p className="text-slate-600 text-sm">
                            اطلاعات کارت‌های بانکی شما با استفاده از پروتکل‌های امنیتی پیشرفته رمزنگاری شده و به صورت ایمن ذخیره می‌شوند. ما هرگز اطلاعات CVV2 یا رمز دوم کارت شما را ذخیره نمی‌کنیم.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
