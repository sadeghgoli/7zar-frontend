"use client";
import { useState } from "react";
import { FaPhone, FaEnvelope, FaMapMarkerAlt, FaClock, FaWhatsapp, FaTelegram, FaInstagram } from "react-icons/fa";
import Layout from "@/layouts/Nav";
import Input from "@/components/elements/form/input/input";
import { Button } from "@/components/elements/button/Button";

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: ""
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        // Simulate form submission
        setTimeout(() => {
            setIsSubmitting(false);
            setSubmitSuccess(true);
            setFormData({
                name: "",
                email: "",
                phone: "",
                subject: "",
                message: ""
            });
            
            // Reset success message after 5 seconds
            setTimeout(() => {
                setSubmitSuccess(false);
            }, 5000);
        }, 1500);
    };

    return (
        <Layout>
            <div className="py-12 px-4">
                <div className="max-w-6xl mx-auto">
                    <div className="text-center mb-12">
                        <h1 className="text-3xl font-bold mb-4">تماس با ما</h1>
                        <p className="text-slate-500 max-w-2xl mx-auto">
                            برای ارتباط با کارشناسان سون زر، پیشنهادات، انتقادات و یا سوالات خود را از طریق فرم زیر با ما در میان بگذارید.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Contact info */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-xl shadow-md p-6 h-full">
                                <h2 className="text-xl font-bold mb-6 text-[#b47d27]">اطلاعات تماس</h2>
                                
                                <div className="space-y-6">
                                    <div className="flex items-start">
                                        <div className="bg-[#b47d27]/10 p-3 rounded-lg ml-4">
                                            <FaPhone className="text-[#b47d27]" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold mb-1">شماره تماس</h3>
                                            <p className="text-slate-500">۰۹۱۵۱۷۰۶۸۹۷</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-start">
                                        <div className="bg-[#b47d27]/10 p-3 rounded-lg ml-4">
                                            <FaEnvelope className="text-[#b47d27]" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold mb-1">ایمیل</h3>
                                            <p className="text-slate-500">info@7zar.com</p>
                                            <p className="text-slate-500">support@7zar.com</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-start">
                                        <div className="bg-[#b47d27]/10 p-3 rounded-lg ml-4">
                                            <FaMapMarkerAlt className="text-[#b47d27]" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold mb-1">آدرس</h3>
                                            <p className="text-slate-500">چهار راه بیهق، طلافروشی صادقی منش</p>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-start">
                                        <div className="bg-[#b47d27]/10 p-3 rounded-lg ml-4">
                                            <FaClock className="text-[#b47d27]" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold mb-1">ساعات کاری</h3>
                                            <p className="text-slate-500">شنبه تا چهارشنبه: 9 الی 17</p>
                                            <p className="text-slate-500">پنجشنبه: 9 الی 13</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="mt-8">
                                    <h3 className="font-bold mb-3">ما را در شبکه‌های اجتماعی دنبال کنید</h3>
                                    <div className="flex gap-4">
                                        <a href="https://instagram.com/7zar" target="_blank" rel="noopener noreferrer" aria-label="اینستاگرام" className="bg-[#b47d27]/10 p-3 rounded-lg hover:bg-[#b47d27]/20 transition-all">
                                            <FaInstagram className="text-[#b47d27]" />
                                        </a>
                                        <a href="https://t.me/sevenzar" target="_blank" rel="noopener noreferrer" aria-label="تلگرام" className="bg-[#b47d27]/10 p-3 rounded-lg hover:bg-[#b47d27]/20 transition-all">
                                            <FaTelegram className="text-[#b47d27]" />
                                        </a>
                                        <a href="https://wa.me/989151706897" target="_blank" rel="noopener noreferrer" aria-label="واتساپ" className="bg-[#b47d27]/10 p-3 rounded-lg hover:bg-[#b47d27]/20 transition-all">
                                            <FaWhatsapp className="text-[#b47d27]" />
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact form */}
                        <div className="lg:col-span-2">
                            <div className="bg-white rounded-xl shadow-md p-6">
                                <h2 className="text-xl font-bold mb-6 text-[#b47d27]">فرم تماس</h2>
                                
                                {submitSuccess && (
                                    <div className="bg-green-50 border border-green-100 text-green-700 p-4 rounded-lg mb-6">
                                        پیام شما با موفقیت ارسال شد. کارشناسان ما در اسرع وقت با شما تماس خواهند گرفت.
                                    </div>
                                )}
                                
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                نام و نام خانوادگی *
                                            </label>
                                            <Input 
                                                size="md"
                                                name="name"
                                                placeholder="نام و نام خانوادگی خود را وارد کنید"
                                                value={formData.name}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                        
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                شماره تماس *
                                            </label>
                                            <Input 
                                                size="md"
                                                name="phone"
                                                placeholder="شماره تماس خود را وارد کنید"
                                                value={formData.phone}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                        
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                ایمیل
                                            </label>
                                            <Input 
                                                size="md"
                                                name="email"
                                                placeholder="ایمیل خود را وارد کنید"
                                                value={formData.email}
                                                onChange={handleChange}
                                            />
                                        </div>
                                        
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                موضوع *
                                            </label>
                                            <Input 
                                                size="md"
                                                name="subject"
                                                placeholder="موضوع پیام خود را وارد کنید"
                                                value={formData.subject}
                                                onChange={handleChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            پیام *
                                        </label>
                                        <textarea 
                                            className="w-full border border-slate-300 rounded-lg p-3 min-h-[150px]"
                                            name="message"
                                            placeholder="پیام خود را وارد کنید..."
                                            value={formData.message}
                                            onChange={handleChange}
                                            required
                                        ></textarea>
                                    </div>
                                    
                                    <div className="flex justify-end">
                                        <Button 
                                            type="submit"
                                            classes="py-3 px-8 font-bold bg-[#b47d27] text-white hover:bg-[#a06c1e] transition-all"
                                            disabled={isSubmitting}
                                        >
                                            {isSubmitting ? 'در حال ارسال...' : 'ارسال پیام'}
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                    
                    {/* Map */}
                    <div className="mt-12">
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h2 className="text-xl font-bold mb-6 text-[#b47d27]">موقعیت ما روی نقشه</h2>
                            <div className="overflow-hidden rounded-lg bg-slate-100">
                                <iframe
                                    title="موقعیت طلافروشی صادقی منش روی نقشه"
                                    src="https://www.google.com/maps?q=36.2151823,57.6678228&hl=fa&z=16&output=embed"
                                    className="h-96 w-full border-0"
                                    loading="lazy"
                                    allowFullScreen
                                    referrerPolicy="no-referrer-when-downgrade"
                                />
                            </div>
                            <a
                                href="https://www.google.com/maps/dir/?api=1&destination=36.2151823,57.6678228"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#b47d27] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#9a6b22]"
                            >
                                مسیریابی تا طلافروشی صادقی منش
                            </a>
                        </div>
                    </div>
                    
                    {/* FAQ */}
                    <div className="mt-12">
                        <div className="bg-white rounded-xl shadow-md p-6">
                            <h2 className="text-xl font-bold mb-6 text-[#b47d27]">سوالات متداول</h2>
                            
                            <div className="space-y-4">
                                <div className="border-b pb-4">
                                    <h3 className="font-bold mb-2">چگونه می‌توانم با پشتیبانی تماس بگیرم؟</h3>
                                    <p className="text-slate-600">
                                        شما می‌توانید از طریق شماره تماس ۰۹۱۵۱۷۰۶۸۹۷، ایمیل support@7zar.com و یا فرم تماس بالا با پشتیبانی ارتباط برقرار کنید.
                                    </p>
                                </div>
                                
                                <div className="border-b pb-4">
                                    <h3 className="font-bold mb-2">ساعات پاسخگویی پشتیبانی چگونه است؟</h3>
                                    <p className="text-slate-600">
                                        پشتیبانی تلفنی از شنبه تا چهارشنبه از ساعت 9 الی 17 و پنجشنبه‌ها از ساعت 9 الی 13 پاسخگوی شماست. پشتیبانی آنلاین نیز به صورت 24 ساعته در خدمت شماست.
                                    </p>
                                </div>
                                
                                <div>
                                    <h3 className="font-bold mb-2">چقدر طول می‌کشد تا به پیام من پاسخ داده شود؟</h3>
                                    <p className="text-slate-600">
                                        تیم پشتیبانی ما معمولاً در کمتر از 24 ساعت کاری به پیام‌های دریافتی پاسخ می‌دهد. در موارد اضطراری می‌توانید با شماره تماس پشتیبانی تماس بگیرید.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
}
