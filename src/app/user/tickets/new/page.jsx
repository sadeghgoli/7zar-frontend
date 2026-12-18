"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { FaPaperPlane, FaTimes, FaTag, FaCommentDots } from "react-icons/fa";
import toast from "react-hot-toast";

export default function NewTicketPage() {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        subject: '',
        department: 'پشتیبانی فنی',
        priority: 'متوسط',
        message: '',
    });
    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        if (errors[name]) setErrors({ ...errors, [name]: '' });
    };

    const validate = () => {
        const newErrors = {};
        if (!formData.subject.trim()) newErrors.subject = 'موضوع الزامی است';
        if (!formData.message.trim()) newErrors.message = 'متن پیام الزامی است';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        
        setIsSubmitting(true);
        try {
            const getCookie = (name) => {
                const value = `; ${document.cookie}`;
                const parts = value.split(`; ${name}=`);
                if (parts.length === 2) return parts.pop().split(';').shift();
                return null;
            };

            const token = getCookie('userToken');
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            if (!token || !user.id) {
                toast.error('کاربر وارد نشده است');
                router.push('/login');
                return;
            }

            // Map Persian values to API values
            const priorityMap = {
                'کم': 'LOW',
                'متوسط': 'MEDIUM', 
                'بالا': 'HIGH',
                'بحرانی': 'CRITICAL'
            };

            const departmentMap = {
                'پشتیبانی فنی': 'TECHNICAL',
                'امور مالی': 'FINANCIAL',
                'تحویل فیزیکی': 'DELIVERY',
                'دیگر': 'OTHER'
            };

            const response = await fetch(`/api/users/${user.id}/tickets`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    subject: formData.subject,
                    department: departmentMap[formData.department],
                    priority: priorityMap[formData.priority],
                    message: formData.message,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'خطا در ایجاد تیکت');
            }

            const data = await response.json();
            toast.success('تیکت با موفقیت ثبت شد');
            router.push('/user/tickets');
        } catch (error) {
            console.error('Error creating ticket:', error);
            toast.error(error.message || 'خطا در ایجاد تیکت');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">ثبت تیکت جدید</h1>
                    <p className="text-gray-500 mt-1">برای طرح مشکل یا سوال جدید فرم زیر را تکمیل کنید</p>
                </div>
                <Link 
                    href="/user/tickets" 
                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    <FaTimes />
                    انصراف
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6">
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                موضوع <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="subject"
                                value={formData.subject}
                                onChange={handleChange}
                                className={`block w-full py-2 px-3 border ${errors.subject ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-[#b47d27]/30 focus:border-[#b47d27] outline-none`}
                                placeholder="موضوع تیکت را وارد کنید"
                            />
                            {errors.subject && <p className="mt-1 text-sm text-red-600">{errors.subject}</p>}
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">دپارتمان</label>
                            <select 
                                name="department" 
                                value={formData.department} 
                                onChange={handleChange} 
                                className="block w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#b47d27]/30 focus:border-[#b47d27] outline-none"
                            >
                                <option value="پشتیبانی فنی">پشتیبانی فنی</option>
                                <option value="امور مالی">امور مالی</option>
                                <option value="تحویل فیزیکی">تحویل فیزیکی</option>
                                <option value="دیگر">دیگر</option>
                            </select>
                        </div>
                        
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">اولویت</label>
                            <select 
                                name="priority" 
                                value={formData.priority} 
                                onChange={handleChange} 
                                className="block w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#b47d27]/30 focus:border-[#b47d27] outline-none"
                            >
                                <option value="کم">کم</option>
                                <option value="متوسط">متوسط</option>
                                <option value="بالا">بالا</option>
                                <option value="بحرانی">بحرانی</option>
                            </select>
                        </div>
                        
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                متن پیام <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                name="message"
                                rows={6}
                                value={formData.message}
                                onChange={handleChange}
                                className={`block w-full py-2 px-3 border ${errors.message ? 'border-red-300' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-[#b47d27]/30 focus:border-[#b47d27] outline-none`}
                                placeholder="توضیحات کامل مشکل یا سوال خود را بنویسید"
                            />
                            {errors.message && <p className="mt-1 text-sm text-red-600">{errors.message}</p>}
                        </div>
                    </div>
                    
                    <div className="mt-8 flex flex-col sm:flex-row justify-end gap-3">
                        <Link 
                            href="/user/tickets" 
                            className="py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg flex items-center justify-center"
                        >
                            <FaTimes className="ml-1" />
                            انصراف
                        </Link>
                        <button 
                            type="submit" 
                            disabled={isSubmitting} 
                            className={`py-2 px-4 bg-[#b47d27] hover:bg-[#a06c1e] text-white rounded-lg flex items-center justify-center ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isSubmitting ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white ml-2"></div>
                                    در حال ارسال...
                                </>
                            ) : (
                                <>
                                    <FaPaperPlane className="ml-1" />
                                    ارسال تیکت
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800 text-sm flex items-start">
                <FaCommentDots className="ml-2 mt-0.5" />
                <div>
                    <p className="font-medium mb-1">راهنمای ثبت تیکت:</p>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                        <li>موضوع تیکت را به صورت خلاصه و واضح بنویسید</li>
                        <li>در متن پیام، مشکل یا سوال خود را به طور کامل توضیح دهید</li>
                        <li>اولویت بحرانی فقط برای مشکلات فوری و مهم استفاده کنید</li>
                        <li>پس از ارسال، تیکت شما در کمتر از 24 ساعت پاسخ داده خواهد شد</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
