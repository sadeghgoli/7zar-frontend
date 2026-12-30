import { notFound } from "next/navigation";
import { isValidPriceAnalysisToken } from "@/lib/price-analysis-access";
import PriceAnalysisClient from "./PriceAnalysisClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "تحلیل قیمت طلا - سون زر",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function PriceAnalysisTokenPage({ params }) {
  const { token } = await params;
  if (!isValidPriceAnalysisToken(token)) notFound();
  return <PriceAnalysisClient />;
}
