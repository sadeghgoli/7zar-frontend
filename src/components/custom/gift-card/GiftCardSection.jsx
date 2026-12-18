'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Container from '@/components/elements/container/Container';
import Title from '@/components/elements/title/Title';
import API_CONFIG from '@/config/api';

const weightOptions = ['0.1', '0.2', '0.5', '1', '2', '5'];

const designOptions = [
	{
		id: 'design-1',
		label: 'طرح ۱',
		badge: 'طرح ۱',
		frontSrc: '/img/cards/card-d-1.png',
		backSrc: '/img/cards/card-d-2.png',
	},
	{
		id: 'design-2',
		label: 'طرح 2',
		badge: 'طرح 2',
		frontSrc: '/img/cards/card-d-3.png',
		backSrc: '/img/cards/card-d-4.png',
	},
	{
 		id: 'design-3',
 		label: 'طرح ۳',
 		badge: 'طرح ۳',
 		frontSrc: '/img/cards/card-d-6.png',
 		backSrc: '/img/cards/card-d-5.png',
 	},
];

export default function GiftCardSection() {
	const [selectedWeight, setSelectedWeight] = useState('1');
	const [customMessage, setCustomMessage] = useState('تولدت مبارک! همیشه درخشان باشی ✨');
	const [selectedDesign, setSelectedDesign] = useState(designOptions[0]);
	const [perGramPrice, setPerGramPrice] = useState('-');
	const [perGramPriceNum, setPerGramPriceNum] = useState(null);
	const [totalPrice, setTotalPrice] = useState('-');

	useEffect(() => {
		let isMounted = true;
		const baseUrl = API_CONFIG.baseUrl || 'http://localhost:3000';

		const formatRial = (value) => {
			try {
				const number = typeof value === 'number' ? value : Number(String(value).replace(/[^0-9.-]/g, ''));
				if (!isFinite(number)) return '-';
				return number.toLocaleString('fa-IR');
			} catch {
				return '-';
			}
		};

		const normalizePrice = (val) => {
			if (val == null) return NaN;
			const num = Number(String(val).replace(/[^0-9.-]/g, ''));
			return isFinite(num) ? num : NaN;
		};

		const fetchPrice = async () => {
			try {
				const res = await fetch(`${baseUrl}/gold-price/current`, { cache: 'no-store' });
				if (!res.ok) return;
				const data = await res.json();
				const raw = data?.data?.price;
				const num = normalizePrice(raw);
				if (isMounted && isFinite(num)) {
					setPerGramPrice(formatRial(num));
					setPerGramPriceNum(num);
				}
			} catch {}
		};

		fetchPrice();
		const id = setInterval(fetchPrice, 15000);
		return () => {
			isMounted = false;
			clearInterval(id);
		};
	}, []);

	useEffect(() => {
		if (typeof perGramPriceNum === 'number') {
			const w = Number(selectedWeight);
			if (isFinite(w)) {
				const total = perGramPriceNum * w;
				try {
					setTotalPrice(total.toLocaleString('fa-IR'));
				} catch {
					setTotalPrice('-');
				}
			} else {
				setTotalPrice('-');
			}
		} else {
			setTotalPrice('-');
		}
	}, [perGramPriceNum, selectedWeight]);

	return (
		<section className="py-16 bg-white">
			<Container>
				<Title type={'h2'} classes={'text-3xl font-bold text-center mb-4'}>
					کارت طلایی سون زر
				</Title>
				<p className="text-slate-600 text-center max-w-2xl mx-auto mb-10">
					کارت‌های هدیه طلا دارای QRCode و توکن یکتا هستند. با وارد کردن توکن، حساب کاربر به اندازه مقدار انتخابی با طلا شارژ می‌شود. این کارت‌ها قابل خرید برای خود یا هدیه دادن به دیگران هستند.
				</p>

				<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
					{/* فرم خرید کارت هدیه */}
					<div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
						<p className="font-bold text-lg mb-4 text-slate-800">انتخاب مقدار طلا (به گرم)</p>
						<div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
							{weightOptions.map((w) => (
								<button
									key={w}
									onClick={() => setSelectedWeight(w)}
									className={`rounded-lg py-3 border text-slate-700 transition ${selectedWeight === w ? 'border-[#b47d27] bg-[#b47d27]/5' : 'border-[#b47d27]/30 hover:border-[#b47d27]'}`}
								>
									{w} گرم
								</button>
							))}
						</div>

						{/* قیمت روز و مبلغ نهایی */}
						<div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
							<div className="p-3 rounded-lg border border-slate-200 bg-white">
								<p className="text-sm text-slate-600">قیمت روز هر گرم</p>
								<p className="text-xl font-bold text-slate-800 mt-1">{perGramPrice} تومان</p>
							</div>
							<div className="p-3 rounded-lg border border-slate-200 bg-white">
								<p className="text-sm text-slate-600">مبلغ پرداختی ({selectedWeight} گرم)</p>
								<p className="text-xl font-bold text-[#b47d27] mt-1">{totalPrice} تومان</p>
							</div>
						</div>

						{/* انتخاب طرح کارت */}
						<div className="mt-6">
							<p className="block text-sm text-slate-600 mb-3">انتخاب طرح کارت</p>
							<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
								{designOptions.map((d) => (
									<button
										key={d.id}
										onClick={() => setSelectedDesign(d)}
										className={`group border rounded-lg p-3 text-slate-700 transition ${selectedDesign.id === d.id ? 'border-[#b47d27]' : 'border-slate-200 hover:border-[#b47d27]'}`}
									>
										<div className="flex items-center gap-2">
											<div className="w-20 h-12 relative rounded overflow-hidden border">
												<Image src={d.frontSrc} alt={`${d.label} front`} fill className="object-cover" />
											</div>
											<div className="w-20 h-12 relative rounded overflow-hidden border">
												<Image src={d.backSrc} alt={`${d.label} back`} fill className="object-cover" />
											</div>
										</div>
										<span className="text-sm block mt-2">{d.label}</span>
									</button>
								))}
							</div>
						</div>

						<div className="mt-6">
							<label className="block text-sm text-slate-600 mb-2">پیام روی کارت (اختیاری)</label>
							<textarea
								className="w-full rounded-lg border border-slate-200 focus:border-[#b47d27] focus:ring-0 p-3"
								rows={3}
								placeholder="مثلاً: تولدت مبارک!"
								value={customMessage}
								onChange={(e) => setCustomMessage(e.target.value)}
							/>
						</div>

						<div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
							<button className="bg-[#b47d27] hover:bg-[#a06c1e] text-white rounded-lg py-3 font-bold">خرید کارت هدیه</button>
							<button className="border border-[#b47d27] text-[#b47d27] hover:bg-[#b47d27]/5 rounded-lg py-3 font-bold">ارسال برای دیگران</button>
						</div>

					</div>

					{/* پیش‌نمایش کارت: رو و پشت */}
					<div className="bg-gradient-to-br from-[#f0e6d2] to-[#f8f4e9] rounded-2xl p-6 border border-[#b47d27]/30">
						{/* روی کارت */}
						<div className="relative w-full max-w-md mx-auto rounded-xl overflow-hidden border border-slate-200 shadow-md">
						<Image
								src={selectedDesign.frontSrc}
								alt="Gift Card Front"
								width={800}
								height={500}
								className="w-full h-auto object-cover"
								priority
							/>
							<div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-between">
								<div className="flex items-center justify-between">
									<p className="text-white font-bold drop-shadow">سون زر</p>
									<span className="bg-white/80 text-[#b47d27] border border-[#b47d27]/30 text-[10px] sm:text-xs px-2 py-1 rounded-md">طرح: {selectedDesign.badge}</span>
								</div>
								<div className="flex items-end justify-between">
									<div>
										<p className="text-white/80 text-[11px] sm:text-sm">
											<span className="inline-block px-2 py-0.5 rounded bg-black/45 backdrop-blur-sm">مقدار طلا</span>
										</p>
										<p className="text-white text-xl sm:text-2xl font-bold drop-shadow">
											<span className="inline-block px-2 py-1 rounded-md bg-black/55 backdrop-blur-sm">
												{selectedWeight} گرم
											</span>
										</p>
									</div>
									<img src="/img/placeholder.svg" alt="QR Code" className="w-16 h-16 sm:w-20 sm:h-20 bg-white/80 p-2 rounded" />
								</div>
							</div>
						</div>

						{/* پشت کارت */}
						<div className="mt-6 relative w-full max-w-md mx-auto rounded-xl overflow-hidden border border-slate-200 shadow-md">
						<Image
								src={selectedDesign.backSrc}
								alt="Gift Card Back"
								width={800}
								height={500}
								className="w-full h-auto object-cover"
							/>
							<div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-end">
								{/* لوگو بالای باکس */}
								<div className="w-full flex items-center justify-center mb-2">
									<Image src="/img/dummy/logo-with-text.png" alt="Iran Gold Star" width={120} height={28} className="h-auto w-28 drop-shadow" />
								</div>
								<div className="bg-black/35 backdrop-blur-sm text-white rounded-lg p-3">
									<p className="text-[10px] sm:text-xs opacity-90">پیام روی کارت</p>
									<p className="text-sm sm:text-base leading-relaxed">{customMessage || '—'}</p>
									<div className="mt-3">
										<p className="text-[10px] sm:text-xs opacity-90">توکن کارت</p>
										<p className="font-mono tracking-wider text-sm sm:text-base">IGS-GIFT-XXXX-XXXX-1234</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</Container>
		</section>
	);
}


