"use client";
import { Menu, MenuItem, Sidebar } from "react-pro-sidebar";
import { LuLayoutDashboard } from "react-icons/lu";
import { AiOutlineGold } from "react-icons/ai";
import { IoWalletOutline } from "react-icons/io5";
import { PiChartBarLight, PiHandWithdrawLight, PiSignOut, PiTruckLight, PiUser } from "react-icons/pi";
import { CiCreditCard2, CiDollar } from "react-icons/ci";
import { BsCoin } from "react-icons/bs";
import { FaTicketAlt } from "react-icons/fa";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import MeshImage from "@/components/elements/MeshImage";
import { useEffect, useState } from "react";

const UserAside = ({ closeMobileSidebar }) => {
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [goldBalance, setGoldBalance] = useState(null);
    const [portfolioValue, setPortfolioValue] = useState(null);
    const [fiatBalance, setFiatBalance] = useState(null);
    
    const menuItems = [
        {
            name: "داشبورد",
            icon: <LuLayoutDashboard size={20} />,
            path: "/user"
        },
        {
            name: "خرید و فروش طلا",
            icon: <AiOutlineGold size={20} />,
            path: "/user/trade"
        },
        {
            name: "کیف پول",
            icon: <IoWalletOutline size={20} />,
            path: "/user/wallet"
        },
        {
            name: "واریز و برداشت",
            icon: <PiHandWithdrawLight size={20} />,
            path: "/user/deposit-withdraw"
        },
        {
            name: "تسویه حساب",
            icon: <CiDollar size={20} />,
            path: "/user/settlement"
        },
        {
            name: "تحویل فیزیکی",
            icon: <PiTruckLight size={20} />,
            path: "/user/physical-delivery"
        },
        {
            name: "کارت‌های بانکی",
            icon: <CiCreditCard2 size={20} />,
            path: "/user/bank-cards"
        },
        {
            name: "گزارش‌ها",
            icon: <PiChartBarLight size={20} />,
            path: "/user/reports"
        },
        {
            name: "تیکت‌های پشتیبانی",
            icon: <FaTicketAlt size={20} />,
            path: "/user/tickets"
        },
        {
            name: "کسب درآمد",
            icon: <CiDollar size={20} />,
            path: "/user/affiliate"
        },
        {
            name: "پروفایل",
            icon: <PiUser size={20} />,
            path: "/user/profile"
        }
    ];

    const handleMenuItemClick = () => {
        if (closeMobileSidebar) {
            closeMobileSidebar();
        }
    };

    const handleLogout = () => {
        try {
            // clear auth cookie
            document.cookie = "userToken=; path=/; max-age=0; samesite=strict";
            // clear local storage user data
            localStorage.removeItem('user');
        } catch {}
        // redirect to home
        router.push('/');
    };

    useEffect(() => {
        const getCookie = (name) => {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2) return parts.pop().split(';').shift();
            return null;
        };

        const t = getCookie('userToken');
        setToken(t);

        const uStr = localStorage.getItem('user');
        if (uStr) {
            try { setUser(JSON.parse(uStr)); } catch { setUser(null); }
        }
    }, []);

    useEffect(() => {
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
                if (res.ok && data) {
                    if (typeof data.goldBalance === 'number') setGoldBalance(data.goldBalance);
                    if (typeof data.portfolioValue === 'number') setPortfolioValue(data.portfolioValue);
                    if (typeof data.fiatBalance === 'number') setFiatBalance(data.fiatBalance);
                }
            } catch {}

            // تلاش برای دریافت موجودی تومانی از مسیر کیف پول‌ها در صورت عدم وجود در داشبورد
            if (fiatBalance == null) {
                try {
                    const res2 = await fetch(`/api/users/wallets?userId=${encodeURIComponent(user.id)}`, {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        },
                    });
                    const data2 = await res2.json();
                    // حالت‌های مختلف پاسخ را پشتیبانی کن
                    if (res2.ok && data2) {
                        if (typeof data2.fiatBalance === 'number') {
                            setFiatBalance(data2.fiatBalance);
                        } else if (Array.isArray(data2)) {
                            const me = data2.find((w) => w?.userId === user.id || w?.user?.id === user.id);
                            if (me && typeof me.balance === 'number') setFiatBalance(me.balance);
                        } else if (Array.isArray(data2?.data)) {
                            const me = data2.data.find((w) => w?.userId === user.id || w?.user?.id === user.id);
                            if (me && (typeof me.balance === 'number' || typeof me.balance === 'string')) setFiatBalance(Number(me.balance));
                        }
                    }
                } catch {}
            }
        };
        fetchDashboard();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user?.id, token]);

    const formatNumber = (num) => {
        if (num == null || Number.isNaN(num)) return '-';
        try { return new Intl.NumberFormat('fa-IR').format(num); } catch { return String(num); }
    };

    const formatRial = (num) => {
        if (num == null || Number.isNaN(num)) return '-';
        try { return new Intl.NumberFormat('fa-IR').format(Math.round(num)); } catch { return String(num); }
    };

    return (
        <Sidebar className="h-full">
            {/* User profile summary */}
            <div className="p-4 border-b">
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full bg-slate-100 overflow-hidden">
                        <MeshImage 
                            src="/img/avatars/placeholder.webp" 
                            alt="User avatar" 
                            width={48} 
                            height={48}
                        />
                    </div>
                    <div>
                        <p className="font-bold">{user?.firstName || user?.lastName ? `${user?.firstName || ''} ${user?.lastName || ''}`.trim() : 'کاربر'}</p>
                        <p className="text-sm text-slate-500">{user?.phone || '-'}</p>
                    </div>
                </div>
                
                {/* Gold balance summary */}
                <div className="bg-gradient-to-r from-[#b47d27]/10 to-[#d4a04f]/10 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                        <BsCoin className="text-[#b47d27]" />
                        <p className="text-sm font-bold">موجودی طلا</p>
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-lg font-bold text-[#b47d27]">{goldBalance != null ? `${formatNumber(goldBalance.toFixed ? Number(goldBalance.toFixed(2)) : goldBalance)} گرم` : '-'}</p>
                        <p className="text-xs text-slate-500">{portfolioValue != null ? `معادل ${formatNumber(Math.round(portfolioValue))} تومان` : ''}</p>
                    </div>
                </div>

                {/* Rial wallet balance summary */}
                <div className="mt-3 bg-gradient-to-r from-emerald-500/10 to-emerald-600/10 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                        <IoWalletOutline className="text-emerald-600" />
                        <p className="text-sm font-bold">موجودی تومانی</p>
                    </div>
                    <div className="flex items-center justify-end">
                        <p className="text-md font-bold text-emerald-700">{fiatBalance != null ? `${formatRial(fiatBalance)} تومان` : '-'}</p>
                    </div>
                </div>
            </div>
            
            {/* Menu items */}
            <Menu className="p-3">
                {menuItems.map((item) => (
                    <MenuItem 
                        key={item.path}
                        component={<Link href={item.path} onClick={handleMenuItemClick} />}
                        active={pathname === item.path}
                        className={`my-1 rounded-lg transition-all ${pathname === item.path ? 'bg-[#b47d27]/10 text-[#b47d27] font-bold' : 'hover:bg-slate-50'}`}
                    >
                        <div className="flex items-center gap-3 py-2">
                            <span className={pathname === item.path ? 'text-[#b47d27]' : ''}>{item.icon}</span>
                            {item.name}
                        </div>
                    </MenuItem>
                ))}
                
                {/* Logout button */}
                <MenuItem 
                    className="mt-6 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    onClick={() => { handleMenuItemClick(); handleLogout(); }}
                >
                    <div className="flex items-center gap-3 py-2">
                        <PiSignOut size={20} />
                        خروج
                    </div>
                </MenuItem>
            </Menu>
        </Sidebar>
    );
};

export default UserAside;