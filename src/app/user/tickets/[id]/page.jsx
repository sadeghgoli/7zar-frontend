"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FaArrowRight, FaReply, FaTicketAlt, FaClock, FaUser, FaPaperPlane } from "react-icons/fa";
import toast from "react-hot-toast";

const statusMap = {
    'OPEN': 'باز',
    'ANSWERED': 'پاسخ داده شده', 
    'CLOSED': 'بسته'
};

const priorityMap = {
    'LOW': 'کم',
    'MEDIUM': 'متوسط',
    'HIGH': 'بالا',
    'CRITICAL': 'بحرانی'
};

const statusBadge = (status) => {
    switch (status) {
        case 'باز':
            return 'bg-yellow-100 text-yellow-800';
        case 'پاسخ داده شده':
            return 'bg-blue-100 text-blue-800';
        case 'بسته':
            return 'bg-green-100 text-green-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

const priorityBadge = (priority) => {
    switch (priority) {
        case 'کم':
            return 'bg-gray-100 text-gray-800';
        case 'متوسط':
            return 'bg-blue-100 text-blue-800';
        case 'بالا':
            return 'bg-orange-100 text-orange-800';
        case 'بحرانی':
            return 'bg-red-100 text-red-800';
        default:
            return 'bg-gray-100 text-gray-800';
    }
};

export default function TicketDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [ticket, setTicket] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [newMessage, setNewMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchTicket = async () => {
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
                    setError('کاربر وارد نشده است');
                    setLoading(false);
                    return;
                }

                const response = await fetch(`/api/users/${user.id}/tickets/${params.id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error('خطا در دریافت تیکت');
                }

                const data = await response.json();
                setTicket(data);
                setMessages(data.messages || []);
            } catch (err) {
                console.error('Error fetching ticket:', err);
                setError(err.message);
                toast.error('خطا در دریافت تیکت');
            } finally {
                setLoading(false);
            }
        };

        fetchTicket();
    }, [params.id]);

    const handleReply = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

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

            const response = await fetch(`/api/users/${user.id}/tickets/${params.id}/reply`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message: newMessage,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'خطا در ارسال پاسخ');
            }

            const data = await response.json();
            setMessages([...messages, data]);
            setNewMessage('');
            toast.success('پاسخ شما ارسال شد');
        } catch (error) {
            console.error('Error sending reply:', error);
            toast.error(error.message || 'خطا در ارسال پاسخ');
        } finally {
            setIsSubmitting(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('fa-IR');
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#b47d27]"></div>
                </div>
            </div>
        );
    }

    if (error || !ticket) {
        return (
            <div className="space-y-6">
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                    <p className="text-red-600">{error || 'تیکت یافت نشد'}</p>
                    <Link 
                        href="/user/tickets" 
                        className="mt-4 inline-block bg-[#b47d27] text-white px-4 py-2 rounded-lg"
                    >
                        بازگشت به لیست تیکت‌ها
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">جزئیات تیکت</h1>
                    <p className="text-gray-500 mt-1">تیکت شماره {ticket.id}</p>
                </div>
                <Link 
                    href="/user/tickets" 
                    className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    <FaArrowRight />
                    بازگشت
                </Link>
            </div>

            {/* Ticket Info */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">موضوع</label>
                        <p className="text-lg font-semibold">{ticket.subject}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">وضعیت</label>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusBadge(statusMap[ticket.status])}`}>
                            {statusMap[ticket.status]}
                        </span>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">اولویت</label>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${priorityBadge(priorityMap[ticket.priority])}`}>
                            {priorityMap[ticket.priority]}
                        </span>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500 mb-1">تاریخ ایجاد</label>
                        <p className="text-sm">{formatDate(ticket.createdAt)}</p>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-500 mb-2">پیام اولیه</label>
                    <div className="bg-gray-50 rounded-lg p-4">
                        <p className="text-gray-800 whitespace-pre-wrap">{ticket.message}</p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">مکالمه</h3>
                
                {messages.length > 0 ? (
                    <div className="space-y-4">
                        {messages.map((message, index) => (
                            <div 
                                key={index} 
                                className={`flex ${message.isFromUser ? 'justify-end' : 'justify-start'}`}
                            >
                                <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-lg ${
                                    message.isFromUser 
                                        ? 'bg-[#b47d27] text-white' 
                                        : 'bg-gray-100 text-gray-800'
                                }`}>
                                    <div className="flex items-center gap-2 mb-2">
                                        {message.isFromUser ? (
                                            <FaUser className="text-sm" />
                                        ) : (
                                            <FaTicketAlt className="text-sm" />
                                        )}
                                        <span className="text-xs font-medium">
                                            {message.isFromUser ? 'شما' : 'پشتیبانی'}
                                        </span>
                                        <span className="text-xs opacity-75">
                                            {formatDate(message.createdAt)}
                                        </span>
                                    </div>
                                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8 text-gray-500">
                        <FaClock className="mx-auto h-8 w-8 mb-2" />
                        <p>هنوز پاسخی دریافت نکرده‌اید</p>
                    </div>
                )}
            </div>

            {/* Reply Form */}
            {ticket.status !== 'CLOSED' && (
                <div className="bg-white rounded-xl shadow-sm p-6">
                    <h3 className="text-lg font-semibold mb-4">ارسال پاسخ</h3>
                    <form onSubmit={handleReply}>
                        <div className="mb-4">
                            <textarea
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                rows={4}
                                className="w-full py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#b47d27]/30 focus:border-[#b47d27] outline-none"
                                placeholder="پاسخ خود را بنویسید..."
                                required
                            />
                        </div>
                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={isSubmitting || !newMessage.trim()}
                                className="bg-[#b47d27] hover:bg-[#a06c1e] text-white px-4 py-2 rounded-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        در حال ارسال...
                                    </>
                                ) : (
                                    <>
                                        <FaPaperPlane />
                                        ارسال پاسخ
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {ticket.status === 'CLOSED' && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                    <p className="text-gray-600">این تیکت بسته شده است و امکان ارسال پاسخ وجود ندارد</p>
                </div>
            )}
        </div>
    );
}
