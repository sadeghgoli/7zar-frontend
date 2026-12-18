"use client";

import Container from "@/components/elements/container/Container";

const coins = [
    {
        id: "full-bahar",
        title: "سکه تمام بهار آزادی",
        subtitle: "طرح جدید",
        price: "436,850,000",
        unit: "تومان",
    },
    {
        id: "half-bahar",
        title: "نیم سکه بهار آزادی",
        subtitle: "طرح جدید",
        price: "238,420,000",
        unit: "تومان",
    },
    
];

const CoinsSaleSection = () => {
    return (
            <Container>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {coins.map((c) => (
                        <div key={c.id} className="bg-white p-6 rounded-xl shadow-md border border-slate-100">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <p className="text-lg font-bold text-slate-800">{c.title}</p>
                                    <p className="text-slate-500 text-sm mt-1">{c.subtitle}</p>
                                </div>
                                <div className="w-12 h-12 rounded-full bg-[#b47d27]/10 flex items-center justify-center">
                                    <span className="text-[#b47d27] font-bold">₮</span>
                                </div>
                            </div>
                            <div className="flex items-end gap-2 mb-4">
                                <p className="text-2xl font-bold text-[#b47d27]">{c.price}</p>
                                <p className="text-slate-500 text-xs mb-1">{c.unit}</p>
                            </div>
                            <p className="text-slate-500 text-sm mb-5">قیمت واحد - آماده فروش فوری</p>
                            <div className="flex gap-3">
                                <button className="flex-1 py-2 rounded-lg bg-[#b47d27] text-white font-bold hover:bg-[#a06c1e] transition-colors">خرید</button>
                                <button className="flex-1 py-2 rounded-lg border border-[#b47d27] text-[#b47d27] font-bold hover:bg-[#b47d27]/10 transition-colors">جزئیات</button>
                            </div>
                        </div>
                    ))}
                </div>
            </Container>
    );
};

export default CoinsSaleSection;


