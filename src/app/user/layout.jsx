"use client";
import TopNavigationProvider from "@/components/layouts/top-navigation/TopNavigationProvider";
import Container from "@/components/elements/container/Container";
import UserAside from "@/components/asides/UserAside";
import MobileBottomNav from "@/components/layouts/mobile-bottom-nav/MobileBottomNav";
import { useState, useEffect } from "react";

export default function UserLayout({ children }) {
	const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

	// Close sidebar when clicking outside on mobile
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (isMobileSidebarOpen && !event.target.closest('.sidebar-container') && !event.target.closest('.sidebar-toggle')) {
				setIsMobileSidebarOpen(false);
			}
		};

		document.addEventListener('click', handleClickOutside);
		return () => {
			document.removeEventListener('click', handleClickOutside);
		};
	}, [isMobileSidebarOpen]);

	return (
		<div className="sz-user min-h-screen">
			{/* TopNavigation is fixed, outside the main content */}
			<TopNavigationProvider />

			{/* Mobile sidebar toggle button */}
			<div className="sz-user-fab lg:hidden fixed right-4 z-[86]">
				<button
					type="button"
					onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
					aria-label={isMobileSidebarOpen ? "بستن منوی پنل" : "باز کردن منوی پنل"}
					className="sidebar-toggle bg-[var(--accent)] text-[var(--on-accent)] w-12 h-12 rounded-full flex items-center justify-center shadow-lg"
				>
					{isMobileSidebarOpen ? (
						<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
						</svg>
					) : (
						<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
							<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
						</svg>
					)}
				</button>
			</div>

			{/* Main content with proper top padding to account for navbar height */}
			<div className="pt-[86px] pb-16">
				<Container>
					<div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
						{/* Sidebar - desktop always visible, mobile conditionally visible */}
						<div className={`sidebar-container lg:block ${isMobileSidebarOpen ? 'fixed inset-0 z-[85] bg-black/50' : 'hidden'}`}>
							<div className={`sz-user-card rounded-2xl overflow-hidden lg:w-auto lg:h-auto ${isMobileSidebarOpen ? 'fixed right-0 top-0 bottom-0 w-64 z-40' : ''}`}>
								<UserAside closeMobileSidebar={() => setIsMobileSidebarOpen(false)} />
							</div>
						</div>

						{/* Main content */}
						<div className="lg:col-span-3 min-w-0">
							<div className="sz-user-card rounded-2xl p-4 sm:p-6">
								{children}
							</div>
						</div>
					</div>
				</Container>
			</div>

			<MobileBottomNav />
		</div>
	);
}
