import Layout from "@/layouts/Nav";
import IndexHeroSection from "@/components/layouts/hero-sections/index/IndexHeroSection";
import GoldPriceForm from "@/components/custom/forms/GoldPriceForm";
import CoinsSaleSection from "@/components/custom/coins/CoinsSaleSection";
import GiftCardSection from "@/components/custom/gift-card/GiftCardSection";
import GoldPriceChart from "@/components/custom/charts/GoldPriceChart";
import Title from "@/components/elements/title/Title";
import Container from "@/components/elements/container/Container";
import Script from "next/script";
import { FaShieldAlt, FaClock, FaMoneyBillWave, FaCoins, FaChartLine, FaUserCheck } from "react-icons/fa";
import { MdSupportAgent, MdSecurity } from "react-icons/md";
import { RiExchangeDollarLine } from "react-icons/ri";
import { BsCashCoin } from "react-icons/bs";


export default function Page() {
	return (
		<>
			<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify({
							"@context": "https://schema.org",
							"@type": "WebPage",
							"name": "سون زر - خرید و فروش طلای مجازی امن و مطمئن",
							"description": "سون زر - پلتفرم امن و مطمئن برای خرید و فروش طلای مجازی. سرمایه‌گذاری در طلا بدون نگرانی از نگهداری فیزیکی.",
							"url": "https://7zar.ir",
							"mainEntity": {
								"@type": "FinancialService",
								"name": "سون زر",
								"description": "خدمات خرید و فروش طلای مجازی",
								"serviceType": "Gold Trading",
								"areaServed": "Iran",
								"hasOfferCatalog": {
									"@type": "OfferCatalog",
									"name": "خدمات طلای مجازی",
									"itemListElement": [
										{
											"@type": "Offer",
											"itemOffered": {
												"@type": "Service",
												"name": "خرید طلای مجازی"
											},
											"price": "0",
											"priceCurrency": "IRR"
										},
										{
											"@type": "Offer",
											"itemOffered": {
												"@type": "Service",
												"name": "فروش طلای مجازی"
											},
											"price": "0",
											"priceCurrency": "IRR"
										}
									]
								}
							},
							"breadcrumb": {
								"@type": "BreadcrumbList",
								"itemListElement": [
									{
										"@type": "ListItem",
										"position": 1,
										"name": "خانه",
										"item": "https://7zar.ir"
									}
								]
							}
						})
					}}
				/>
				<script
					type="application/ld+json"
					dangerouslySetInnerHTML={{
						__html: JSON.stringify({
							"@context": "https://schema.org",
							"@type": "FAQPage",
							"mainEntity": [
								{
									"@type": "Question",
									"name": "طلای مجازی چیست؟",
									"acceptedAnswer": {
										"@type": "Answer",
										"text": "طلای مجازی، طلای واقعی است که به نام شما در خزانه‌های استاندارد نگهداری می‌شود و شما می‌توانید آن را به صورت آنلاین خرید و فروش کنید، بدون نیاز به نگهداری فیزیکی آن."
									}
								},
								{
									"@type": "Question",
									"name": "چگونه می‌توانم طلای مجازی خود را به طلای فیزیکی تبدیل کنم؟",
									"acceptedAnswer": {
										"@type": "Answer",
										"text": "شما می‌توانید از طریق پنل کاربری خود درخواست تبدیل طلای مجازی به طلای فیزیکی را ثبت کنید. پس از پرداخت هزینه‌های مربوطه، طلای شما در قالب شمش یا سکه به آدرس شما ارسال می‌شود."
									}
								},
								{
									"@type": "Question",
									"name": "آیا طلای مجازی من بیمه است؟",
									"acceptedAnswer": {
										"@type": "Answer",
										"text": "بله، تمامی طلاهای نگهداری شده در سون زر تحت پوشش بیمه کامل هستند و در صورت بروز هرگونه حادثه، ارزش کامل طلای شما جبران می‌شود."
									}
								},
								{
									"@type": "Question",
									"name": "حداقل میزان سرمایه‌گذاری چقدر است؟",
									"acceptedAnswer": {
										"@type": "Answer",
										"text": "حداقل میزان سرمایه‌گذاری در سون زر 100 هزار تومان است که معادل چند میلی‌گرم طلا می‌باشد."
									}
								}
							]
						})
					}}
				/>
			<Layout>
			<IndexHeroSection></IndexHeroSection>
			<main className="hidden lg:block">

				{/* قیمت لحظه ای و فروش سکه */}
				<section className="py-8 bg-slate-50">
					<CoinsSaleSection />
				</section>
				{/* بخش مزایا */}
				<section className="py-10 bg-white">
					<Container classes={'p-8'}>
						<Title type={'h2'} classes={'text-3xl font-bold text-center mb-10'}>
							چرا از سون زر طلا بخرم؟
						</Title>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-6">
							<div className="border border-[#b47d27]/30 p-6 rounded-xl hover:shadow-lg transition-all">
								<div className="flex items-center mb-4">
									<div className="bg-[#b47d27]/10 p-3 rounded-full">
										<FaClock className="text-[#b47d27] text-2xl" />
									</div>
									<p className={'text-slate-800 text-xl mr-3 font-bold'}>
										24 ساعته
									</p>
								</div>
								<p className="text-slate-600 leading-relaxed">
							در 24 ساعت شبانه روز میتوانید طلای آب شده خود را از سون زر خریداری کرده و سرمایه خود را در مقاطع حساس حفظ کنید.
								</p>
							</div>
							<div className="border border-[#b47d27]/30 p-6 rounded-xl hover:shadow-lg transition-all">
								<div className="flex items-center mb-4">
									<div className="bg-[#b47d27]/10 p-3 rounded-full">
										<FaMoneyBillWave className="text-[#b47d27] text-2xl" />
									</div>
									<p className={'text-slate-800 text-xl mr-3 font-bold'}>
										بدون اجرت
									</p>
								</div>
								<p className="text-slate-600 leading-relaxed">
							طلای خود را با کارمزد شفاف و بدون اجرت و مالیات و کمیسیون فروشنده از سون زر بخرید.
								</p>
							</div>
							<div className="border border-[#b47d27]/30 p-6 rounded-xl hover:shadow-lg transition-all">
								<div className="flex items-center mb-4">
									<div className="bg-[#b47d27]/10 p-3 rounded-full">
										<FaShieldAlt className="text-[#b47d27] text-2xl" />
									</div>
									<p className={'text-slate-800 text-xl mr-3 font-bold'}>
										دارای مجوز
									</p>
								</div>
								<p className="text-slate-600 leading-relaxed">
							سون زر بستری امن را برای کاربران همراه مجوز های معتبر فراهم کرده پس خیالت از خرید راحت باشه!
								</p>
							</div>
							<div className="border border-[#b47d27]/30 p-6 rounded-xl hover:shadow-lg transition-all">
								<div className="flex items-center mb-4">
									<div className="bg-[#b47d27]/10 p-3 rounded-full">
										<BsCashCoin className="text-[#b47d27] text-2xl" />
									</div>
									<p className={'text-slate-800 text-xl mr-3 font-bold'}>
										مبلغ دلخواه
									</p>
								</div>
								<p className="text-slate-600 leading-relaxed">
							با هر مبلغی دوست دارید در سون زر طلا بخرید و سرمایه خود را حفظ کنید. (حداقل خرید 100 هزار تومان)
								</p>
							</div>
						</div>
						
						{/* ویدیو آپارات */}
						<div className="rounded-xl overflow-hidden mt-12 max-w-4xl mx-auto">
							<div className="relative pb-2">
								<Title type={'h2'} classes={'text-2xl font-bold mb-4 text-center'}>
							ویدیوی آموزشی خرید طلا در سون زر
								</Title>
								<div id="53523451795"></div>
								<Script 
									strategy="lazyOnload"
									src="https://www.aparat.com/embed/qnqowe5?data[rnddiv]=53523451795&data[responsive]=yes&titleShow=true" 
								/>
							</div>
						</div>
					</Container>
				</section>
				
				{/* بخش قیمت‌های لحظه‌ای */}
				<section className="py-12 bg-slate-50">
					<Container>
						<Title type={'h2'} classes={'text-3xl font-bold text-center mb-10'}>
							قیمت‌های لحظه‌ای طلا
						</Title>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
							<div className="bg-white p-6 rounded-xl shadow-md border-r-4 border-[#b47d27]">
								<div className="flex justify-between items-center mb-4">
									<p className="text-lg font-bold text-slate-700">طلای 18 عیار</p>
									<div className="bg-green-50 text-green-600 text-xs px-2 py-1 rounded">+1.2%</div>
								</div>
								<div className="flex items-end gap-2">
									<p className="text-3xl font-bold text-[#b47d27]">65,555,000</p>
									<p className="text-slate-500 text-sm mb-1">تومان</p>
								</div>
								<p className="text-slate-500 text-sm mt-2">به ازای هر گرم</p>
							</div>
							<div className="bg-white p-6 rounded-xl shadow-md border-r-4 border-[#b47d27]">
								<div className="flex justify-between items-center mb-4">
									<p className="text-lg font-bold text-slate-700">طلای 24 عیار</p>
									<div className="bg-green-50 text-green-600 text-xs px-2 py-1 rounded">+1.5%</div>
								</div>
								<div className="flex items-end gap-2">
									<p className="text-3xl font-bold text-[#b47d27]">87,406,000</p>
									<p className="text-slate-500 text-sm mb-1">تومان</p>
								</div>
								<p className="text-slate-500 text-sm mt-2">به ازای هر گرم</p>
							</div>
							<div className="bg-white p-6 rounded-xl shadow-md border-r-4 border-[#b47d27]">
								<div className="flex justify-between items-center mb-4">
									<p className="text-lg font-bold text-slate-700">سکه تمام بهار آزادی</p>
									<div className="bg-green-50 text-green-600 text-xs px-2 py-1 rounded">+0.8%</div>
								</div>
								<div className="flex items-end gap-2">
									<p className="text-3xl font-bold text-[#b47d27]">436,850,000</p>
									<p className="text-slate-500 text-sm mb-1">تومان</p>
								</div>
								<p className="text-slate-500 text-sm mt-2">قیمت واحد</p>
							</div>
						</div>
						<div className="bg-white p-6 rounded-xl shadow-md">
							<div className="mb-6">
								<p className="text-xl font-bold">نمودار قیمت طلای 18 عیار</p>
							</div>
							<GoldPriceChart />
						</div>
					</Container>
				</section>
				
				{/* بخش مزایای خرید طلای مجازی */}
				<section className="py-16 bg-white">
					<Container>
						<div className="flex flex-col md:flex-row gap-10">
							<div className="md:w-1/2">
								<Title type={'h2'} classes={'text-3xl font-bold mb-8'}>
							مزایای خرید طلای مجازی در سون زر
								</Title>
								<p className="text-slate-600 leading-relaxed mb-6">
							خرید طلای مجازی یکی از بهترین راه‌های سرمایه‌گذاری در بازار طلا بدون نگرانی از نگهداری فیزیکی آن است. با خرید طلای مجازی در سون زر، شما مالک طلای واقعی هستید اما نیازی به نگهداری فیزیکی آن ندارید.
								</p>
								
								<div className="space-y-4 mt-8">
									<div className="flex items-start">
										<div className="bg-[#b47d27]/10 p-2 rounded-full mt-1">
											<FaShieldAlt className="text-[#b47d27]" />
										</div>
										<div className="mr-4">
											<h4 className="font-bold text-lg mb-1">امنیت بالا</h4>
											<p className="text-slate-600">طلای شما در گاوصندوق‌های استاندارد و تحت نظارت نهادهای قانونی نگهداری می‌شود.</p>
										</div>
									</div>
									
									<div className="flex items-start">
										<div className="bg-[#b47d27]/10 p-2 rounded-full mt-1">
											<FaChartLine className="text-[#b47d27]" />
										</div>
										<div className="mr-4">
											<h4 className="font-bold text-lg mb-1">حفظ ارزش سرمایه</h4>
											<p className="text-slate-600">طلا همواره ارزش خود را در برابر تورم حفظ می‌کند و یک سرمایه‌گذاری مطمئن است.</p>
										</div>
									</div>
									
									<div className="flex items-start">
										<div className="bg-[#b47d27]/10 p-2 rounded-full mt-1">
											<RiExchangeDollarLine className="text-[#b47d27]" />
										</div>
										<div className="mr-4">
											<h4 className="font-bold text-lg mb-1">نقدشوندگی سریع</h4>
											<p className="text-slate-600">امکان فروش آنی طلای مجازی و دریافت وجه در کمترین زمان ممکن.</p>
										</div>
									</div>
									
									<div className="flex items-start">
										<div className="bg-[#b47d27]/10 p-2 rounded-full mt-1">
											<MdSupportAgent className="text-[#b47d27]" />
										</div>
										<div className="mr-4">
											<h4 className="font-bold text-lg mb-1">پشتیبانی 24 ساعته</h4>
											<p className="text-slate-600">تیم پشتیبانی ما در هر ساعت از شبانه‌روز آماده پاسخگویی به سؤالات شما است.</p>
										</div>
									</div>
								</div>
							</div>
							
							<div className="md:w-1/2 flex items-center justify-center">
								<div className="bg-gradient-to-br from-[#f0e6d2] to-[#f8f4e9] p-8 rounded-2xl shadow-lg max-w-md">
									<h3 className="text-2xl font-bold mb-6 text-center text-slate-800">شروع سرمایه‌گذاری</h3>
									<div className="space-y-6">
										<div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
											<div className="bg-[#b47d27]/10 w-10 h-10 rounded-full flex items-center justify-center text-[#b47d27] font-bold">1</div>
											<p className="mr-4 text-slate-700">ثبت‌نام و احراز هویت</p>
										</div>
										<div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
											<div className="bg-[#b47d27]/10 w-10 h-10 rounded-full flex items-center justify-center text-[#b47d27] font-bold">2</div>
											<p className="mr-4 text-slate-700">شارژ حساب کاربری</p>
										</div>
										<div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
											<div className="bg-[#b47d27]/10 w-10 h-10 rounded-full flex items-center justify-center text-[#b47d27] font-bold">3</div>
											<p className="mr-4 text-slate-700">خرید طلا به مقدار دلخواه</p>
										</div>
										<div className="bg-white p-4 rounded-lg shadow-sm flex items-center">
											<div className="bg-[#b47d27]/10 w-10 h-10 rounded-full flex items-center justify-center text-[#b47d27] font-bold">4</div>
											<p className="mr-4 text-slate-700">مدیریت سرمایه در پنل کاربری</p>
										</div>
									</div>
									<button className="w-full bg-[#b47d27] text-white py-3 rounded-lg mt-8 hover:bg-[#a06c1e] transition-all font-bold">
										شروع کنید
									</button>
								</div>
							</div>
						</div>
					</Container>
				</section>
				
				{/* بخش آمار و اطلاعات */}
				<section className="py-16 bg-gradient-to-b from-[#b47d27]/5 to-[#b47d27]/10">
					<Container>
						<Title type={'h2'} classes={'text-3xl font-bold text-center mb-16'}>
							سون زر در یک نگاه
						</Title>
						
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
							<div className="bg-white p-8 rounded-xl shadow-md text-center">
								<div className="w-16 h-16 bg-[#b47d27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
									<FaUserCheck className="text-[#b47d27] text-2xl" />
								</div>
								<p className="text-4xl font-bold text-[#b47d27] mb-2">+۱۲,۰۰۰</p>
								<p className="text-slate-600">کاربر فعال</p>
							</div>
							
							<div className="bg-white p-8 rounded-xl shadow-md text-center">
								<div className="w-16 h-16 bg-[#b47d27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
									<FaCoins className="text-[#b47d27] text-2xl" />
								</div>
								<p className="text-4xl font-bold text-[#b47d27] mb-2">+۱۵۰</p>
								<p className="text-slate-600">کیلوگرم طلای معامله شده</p>
							</div>
							
							<div className="bg-white p-8 rounded-xl shadow-md text-center">
								<div className="w-16 h-16 bg-[#b47d27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
									<MdSecurity className="text-[#b47d27] text-2xl" />
								</div>
								<p className="text-4xl font-bold text-[#b47d27] mb-2">۱۰۰٪</p>
								<p className="text-slate-600">امنیت سرمایه</p>
							</div>
							
							<div className="bg-white p-8 rounded-xl shadow-md text-center">
								<div className="w-16 h-16 bg-[#b47d27]/10 rounded-full flex items-center justify-center mx-auto mb-4">
									<RiExchangeDollarLine className="text-[#b47d27] text-2xl" />
								</div>
								<p className="text-4xl font-bold text-[#b47d27] mb-2">+۸۵,۰۰۰</p>
								<p className="text-slate-600">معامله موفق</p>
							</div>
						</div>
					</Container>
				</section>
				
				{/* بخش نظرات مشتریان */}
				<section className="py-16 bg-white">
					<Container>
						<Title type={'h2'} classes={'text-3xl font-bold text-center mb-4'}>
							نظرات مشتریان ما
						</Title>
						<p className="text-slate-600 text-center max-w-2xl mx-auto mb-12">
							آنچه کاربران ما درباره تجربه خرید و فروش طلای مجازی در سون زر می‌گویند
						</p>
						
						<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
							<div className="bg-slate-50 p-6 rounded-xl">
								<div className="flex items-center mb-4">
									<div className="w-12 h-12 bg-slate-200 rounded-full"></div>
									<div className="mr-3">
										<p className="font-bold">علی محمدی</p>
										<p className="text-slate-500 text-sm">۲ ماه پیش</p>
									</div>
								</div>
								<p className="text-slate-600 leading-relaxed">
							من حدود ۶ ماهه که با سون زر سرمایه‌گذاری می‌کنم. خیالم از بابت امنیت سرمایه‌ام راحته و هر وقت نیاز داشتم به راحتی فروختم و پولش رو گرفتم.
								</p>
								<div className="flex text-[#b47d27] mt-3">
									★★★★★
								</div>
							</div>
							
							<div className="bg-slate-50 p-6 rounded-xl">
								<div className="flex items-center mb-4">
									<div className="w-12 h-12 bg-slate-200 rounded-full"></div>
									<div className="mr-3">
										<p className="font-bold">مریم حسینی</p>
										<p className="text-slate-500 text-sm">۱ هفته پیش</p>
									</div>
								</div>
								<p className="text-slate-600 leading-relaxed">
									پشتیبانی عالی و سرعت انجام معاملات بسیار بالاست. من به عنوان یک خانم که تجربه زیادی در خرید طلا دارم، از خدمات اینجا کاملا راضی هستم.
								</p>
								<div className="flex text-[#b47d27] mt-3">
									★★★★★
								</div>
							</div>
							
							<div className="bg-slate-50 p-6 rounded-xl">
								<div className="flex items-center mb-4">
									<div className="w-12 h-12 bg-slate-200 rounded-full"></div>
									<div className="mr-3">
										<p className="font-bold">رضا کریمی</p>
										<p className="text-slate-500 text-sm">۳ هفته پیش</p>
									</div>
								</div>
								<p className="text-slate-600 leading-relaxed">
									من با مبلغ کمی شروع کردم و الان بعد از یک سال سرمایه‌ام رشد خوبی داشته. کارمزدهای پایین و شفافیت در معاملات واقعا عالیه.
								</p>
								<div className="flex text-[#b47d27] mt-3">
									★★★★☆
								</div>
							</div>
						</div>
					</Container>
				</section>
				
				{/* بخش سوالات متداول */}
				<section className="py-16 bg-slate-50">
					<Container>
						<Title type={'h2'} classes={'text-3xl font-bold text-center mb-12'}>
							سوالات متداول
						</Title>
						
						<div className="max-w-3xl mx-auto space-y-4">
							<div className="bg-white p-5 rounded-xl shadow-sm">
								<div className="flex justify-between items-center cursor-pointer">
									<h3 className="font-bold text-lg">طلای مجازی چیست؟</h3>
									<div className="bg-[#b47d27]/10 w-6 h-6 rounded-full flex items-center justify-center">+</div>
								</div>
								<div className="mt-4 text-slate-600">
									طلای مجازی، طلای واقعی است که به نام شما در خزانه‌های استاندارد نگهداری می‌شود و شما می‌توانید آن را به صورت آنلاین خرید و فروش کنید، بدون نیاز به نگهداری فیزیکی آن.
								</div>
							</div>
							
							<div className="bg-white p-5 rounded-xl shadow-sm">
								<div className="flex justify-between items-center cursor-pointer">
									<h3 className="font-bold text-lg">چگونه می‌توانم طلای مجازی خود را به طلای فیزیکی تبدیل کنم؟</h3>
									<div className="bg-[#b47d27]/10 w-6 h-6 rounded-full flex items-center justify-center">+</div>
								</div>
								<div className="mt-4 text-slate-600">
									شما می‌توانید از طریق پنل کاربری خود درخواست تبدیل طلای مجازی به طلای فیزیکی را ثبت کنید. پس از پرداخت هزینه‌های مربوطه، طلای شما در قالب شمش یا سکه به آدرس شما ارسال می‌شود.
								</div>
							</div>
							
							<div className="bg-white p-5 rounded-xl shadow-sm">
								<div className="flex justify-between items-center cursor-pointer">
									<h3 className="font-bold text-lg">آیا طلای مجازی من بیمه است؟</h3>
									<div className="bg-[#b47d27]/10 w-6 h-6 rounded-full flex items-center justify-center">+</div>
								</div>
								<div className="mt-4 text-slate-600">
									بله، تمامی طلاهای نگهداری شده در سون زر تحت پوشش بیمه کامل هستند و در صورت بروز هرگونه حادثه، ارزش کامل طلای شما جبران می‌شود.
								</div>
							</div>
							
							<div className="bg-white p-5 rounded-xl shadow-sm">
								<div className="flex justify-between items-center cursor-pointer">
									<h3 className="font-bold text-lg">حداقل میزان سرمایه‌گذاری چقدر است؟</h3>
									<div className="bg-[#b47d27]/10 w-6 h-6 rounded-full flex items-center justify-center">+</div>
								</div>
								<div className="mt-4 text-slate-600">
									حداقل میزان سرمایه‌گذاری در سون زر 100 هزار تومان است که معادل چند میلی‌گرم طلا می‌باشد.
								</div>
							</div>
						</div>
					</Container>
				</section>
				
				{/* بخش کارت هدیه طلا */}
				<GiftCardSection />

				{/* بخش CTA */}
				<section className="py-16 bg-gradient-to-r from-[#b47d27] to-[#d4a04f] text-white">
					<Container>
						<div className="text-center max-w-3xl mx-auto">
							<h2 className="text-4xl font-bold mb-6">همین امروز سرمایه‌گذاری خود را شروع کنید</h2>
							<p className="text-white/80 mb-8 text-lg">
								با کمترین مبلغ، طلای خود را خریداری کنید و از مزایای سرمایه‌گذاری در بازار طلا بهره‌مند شوید.
							</p>
							<div className="flex flex-col sm:flex-row gap-4 justify-center">
								<button className="bg-white text-[#b47d27] px-8 py-3 rounded-lg font-bold hover:bg-white/90 transition-all">
									ثبت‌نام کنید
								</button>
								<button className="border border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white/10 transition-all">
									بیشتر بدانید
								</button>
							</div>
						</div>
					</Container>
				</section>
			</main>
		</Layout>
		</>
	);
}


