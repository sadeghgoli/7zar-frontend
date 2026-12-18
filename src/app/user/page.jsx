"use client";
import { useState, useEffect } from "react";
import { FaChartLine, FaArrowUp, FaArrowDown } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import Link from "next/link";

export default function UserDashboard() {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Get token from cookie
                const getCookie = (name) => {
                    const value = `; ${document.cookie}`;
                    const parts = value.split(`; ${name}=`);
                    if (parts.length === 2) return parts.pop().split(';').shift();
                    return null;
                };
                
                const token = getCookie('userToken');
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                
                console.log('Token from cookie:', token ? 'EXISTS' : 'MISSING');
                console.log('Token value:', token);
                console.log('User from localStorage:', user);
                
                if (!token || !user.id) {
                    setError('کاربر وارد نشده است');
                    setLoading(false);
                    return;
                }

                // First test JWT decoding
                console.log('Testing JWT decoding...');
                const jwtResponse = await fetch('/api/users/test-jwt', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                console.log('JWT test response:', jwtResponse.status);
                const jwtData = await jwtResponse.json();
                console.log('JWT test data:', jwtData);

                if (!jwtResponse.ok) {
                    throw new Error(`JWT نامعتبر: ${jwtData.error || 'خطای نامشخص'}`);
                }

                // Then test authentication
                console.log('Testing authentication...');
                const authResponse = await fetch('/api/users/test-auth', {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                console.log('Auth test response:', authResponse.status);
                const authData = await authResponse.json();
                console.log('Auth test data:', authData);

                if (!authResponse.ok) {
                    throw new Error(`احراز هویت ناموفق: ${authData.error || 'خطای نامشخص'}`);
                }

                console.log('Authentication successful, fetching dashboard...');
                const response = await fetch(`/api/users/dashboard/${user.id}`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                    },
                });

                console.log('Dashboard response status:', response.status);
                const data = await response.json();
                console.log('Dashboard response data:', data);

                if (!response.ok) {
                    throw new Error(`خطا در دریافت اطلاعات: ${data.error || 'خطای نامشخص'}`);
                }

                setDashboardData(data);
            } catch (err) {
                console.error('Dashboard fetch error:', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    const formatNumber = (num) => {
        return new Intl.NumberFormat('fa-IR').format(num);
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fa-IR', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).format(date);
    };

    const getTransactionTypeLabel = (type) => {
        const types = {
            'BUY': 'خرید',
            'SELL': 'فروش',
            'TRANSFER': 'انتقال',
            'PHYSICAL_DELIVERY': 'تحویل فیزیکی',
            'TALAYDAR_TRANSFER': 'انتقال طلایار',
        };
        return types[type] || type;
    };

    const getTransactionStatusLabel = (status) => {
        const statuses = {
            'PENDING': 'در انتظار',
            'COMPLETED': 'تکمیل شده',
            'FAILED': 'ناموفق',
            'CANCELED': 'لغو شده',
        };
        return statuses[status] || status;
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

    if (!dashboardData) {
        return (
            <div className="space-y-6">
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 text-center">
                    <p className="text-gray-600">اطلاعاتی یافت نشد</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold">داشبورد</h1>
                <Link href="/user/trade" className="bg-[#b47d27] text-white px-4 py-2 rounded-lg">
                    معامله جدید
                </Link>
            </div>
            
            <div className="bg-gradient-to-r from-[#b47d27] to-[#d4a04f] rounded-xl p-6 text-white">
                <h2 className="text-lg font-bold mb-4">ارزش پورتفوی شما</h2>
                <div className="flex items-end gap-2 mb-1">
                    <span className="text-3xl font-bold">{formatNumber(dashboardData.goldBalance.toFixed(2))}</span>
                    <span>گرم طلا</span>
                </div>
                <div className="text-white/80 mb-4">
                    معادل {formatNumber(Math.round(dashboardData.portfolioValue))} تومان
                </div>
                <div className="flex items-center gap-1">
                    {dashboardData.profitPercentage >= 0 ? (
                        <FaArrowUp className="text-green-200" />
                    ) : (
                        <FaArrowDown className="text-red-200" />
                    )}
                    <span className={dashboardData.profitPercentage >= 0 ? 'text-green-200' : 'text-red-200'}>
                        {dashboardData.profitPercentage >= 0 ? '+' : ''}{dashboardData.profitPercentage.toFixed(2)}% نسبت به هفته گذشته
                    </span>
                </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-xl p-6 shadow-sm">
                <h2 className="text-lg font-bold mb-6">معاملات اخیر</h2>
                {dashboardData.recentTransactions.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b">
                                    <th className="py-3 text-right">نوع</th>
                                    <th className="py-3 text-right">مقدار</th>
                                    <th className="py-3 text-right">قیمت</th>
                                    <th className="py-3 text-right">وضعیت</th>
                                    <th className="py-3 text-right">تاریخ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {dashboardData.recentTransactions.map((transaction) => (
                                    <tr key={transaction.id} className="border-b">
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded-md text-xs ${
                                                transaction.type === 'BUY' 
                                                    ? 'bg-green-50 text-green-600' 
                                                    : 'bg-red-50 text-red-600'
                                            }`}>
                                                {getTransactionTypeLabel(transaction.type)}
                                            </span>
                                        </td>
                                        <td className="py-3">{formatNumber(transaction.amount.toFixed(2))} گرم</td>
                                        <td className="py-3">{formatNumber(Math.round(transaction.goldPrice))} تومان</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded-md text-xs ${
                                                transaction.status === 'COMPLETED' 
                                                    ? 'bg-green-50 text-green-600'
                                                    : transaction.status === 'PENDING'
                                                    ? 'bg-yellow-50 text-yellow-600'
                                                    : 'bg-red-50 text-red-600'
                                            }`}>
                                                {getTransactionStatusLabel(transaction.status)}
                                            </span>
                                        </td>
                                        <td className="py-3">{formatDate(transaction.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-8 text-gray-500">
                        <BsCoin className="mx-auto h-12 w-12 mb-4 text-gray-300" />
                        <p>هنوز معامله‌ای انجام نداده‌اید</p>
                    </div>
                )}
            </div>
        </div>
    );
}