"use client";

import { useState, useEffect } from "react";
import { FaPlus, FaTicketAlt, FaClock, FaCheckCircle, FaTimesCircle, FaSearch, FaFilter } from "react-icons/fa";
import Link from "next/link";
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

export default function UserTicketsPage() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [priorityFilter, setPriorityFilter] = useState('all');

    useEffect(() => {
        const fetchTickets = async () => {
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

                const response = await fetch(`/api/users/${user.id}/tickets`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error('خطا در دریافت تیکت‌ها');
                }

                const data = await response.json();
                setTickets(data || []);
            } catch (err) {
                console.error('Error fetching tickets:', err);
                setError(err.message);
                toast.error('خطا در دریافت تیکت‌ها');
            } finally {
                setLoading(false);
            }
        };

        fetchTickets();
    }, []);

    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch = searchTerm === '' || 
            ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
            ticket.id.toLowerCase().includes(searchTerm.toLowerCase());
        
        const matchesStatus = statusFilter === 'all' || 
            statusMap[ticket.status] === statusFilter;
        
        const matchesPriority = priorityFilter === 'all' || 
            priorityMap[ticket.priority] === priorityFilter;
        
        return matchesSearch && matchesStatus && matchesPriority;
    });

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

    if (error) {
        return (
            <div className="space-y-6">
                <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
                    <p className="text-red-600">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold">تیکت‌های پشتیبانی</h1>
                    <p className="text-gray-500 mt-1">مشاهده و مدیریت تیکت‌های شما</p>
                </div>
                <Link 
                    href="/user/tickets/new" 
                    className="bg-[#b47d27] hover:bg-[#a06c1e] text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    <FaPlus />
                    تیکت جدید
                </Link>
            </div>

            {/* Search and Filter */}
            <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                    <div className="relative flex-1">
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                            <FaSearch className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#b47d27]/30 focus:border-[#b47d27] outline-none"
                            placeholder="جستجو در تیکت‌ها..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        <div className="flex items-center gap-2">
                            <FaFilter className="text-gray-400" />
                            <select
                                className="py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#b47d27]/30 focus:border-[#b47d27] outline-none"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">همه وضعیت‌ها</option>
                                <option value="باز">باز</option>
                                <option value="پاسخ داده شده">پاسخ داده شده</option>
                                <option value="بسته">بسته</option>
                            </select>
                            <select
                                className="py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#b47d27]/30 focus:border-[#b47d27] outline-none"
                                value={priorityFilter}
                                onChange={(e) => setPriorityFilter(e.target.value)}
                            >
                                <option value="all">همه اولویت‌ها</option>
                                <option value="کم">کم</option>
                                <option value="متوسط">متوسط</option>
                                <option value="بالا">بالا</option>
                                <option value="بحرانی">بحرانی</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tickets List */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                {filteredTickets.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">شناسه</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">موضوع</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">وضعیت</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">اولویت</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">تاریخ</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">عملیات</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredTickets.map((ticket) => (
                                    <tr key={ticket.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            <div className="flex items-center gap-2">
                                                <FaTicketAlt className="text-[#b47d27]" />
                                                {ticket.id}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">
                                            {ticket.subject}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusBadge(statusMap[ticket.status])}`}>
                                                {statusMap[ticket.status]}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${priorityBadge(priorityMap[ticket.priority])}`}>
                                                {priorityMap[ticket.priority]}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {formatDate(ticket.createdAt)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                            <Link 
                                                href={`/user/tickets/${ticket.id}`}
                                                className="text-[#b47d27] hover:underline"
                                            >
                                                مشاهده
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <FaTicketAlt className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">تیکتی یافت نشد</h3>
                        <p className="text-gray-500 mb-6">هنوز تیکتی ثبت نکرده‌اید</p>
                        <Link 
                            href="/user/tickets/new"
                            className="bg-[#b47d27] hover:bg-[#a06c1e] text-white px-4 py-2 rounded-lg inline-flex items-center gap-2"
                        >
                            <FaPlus />
                            ایجاد تیکت جدید
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
