import type { Metadata } from "next";
import OpportunityRadar from "@/components/OpportunityRadar";
import PortfolioHealthScore from "@/components/PortfolioHealthScore";
import PortfolioWatch from "@/components/PortfolioWatch";
import ProfileBanner from "@/components/ProfileBanner";

export const metadata: Metadata = {
  title: "Insights - ClarityOne",
  description: "Wealth management insights and portfolio analytics",
};

export default function Insights() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Insights</h1>
          <p className="text-gray-600">AI-powered portfolio insights and investment opportunities</p>
        </div>

        {/* Profile Banner */}
        <ProfileBanner />

        {/* Opportunity Radar Section */}
        <div className="mb-8">
          <OpportunityRadar />
        </div>

        {/* Portfolio Health Score and Watch Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PortfolioHealthScore />
          <PortfolioWatch />
        </div>
      </div>
    </div>
  );
}