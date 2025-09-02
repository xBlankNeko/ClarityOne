import type { Metadata } from "next";
import StatCards from "@/components/StatCards";
import PortfolioProjection from "@/components/PortfolioProjection";
import SmartSuggestions from "@/components/SmartSuggestions";
import RecentActivity from "@/components/RecentActivity";
import PortfolioAllocation from "@/components/PortfolioAllocation";
import ProfileBanner from "@/components/ProfileBanner";

export const metadata: Metadata = {
  title: "Dashboard - ClarityOne",
  description: "Wealth management dashboard for portfolio overview and insights",
};

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Monitor your portfolio performance and get personalized insights</p>
        </div>

        {/* Profile Banner */}
        <ProfileBanner />

        {/* Stat Cards */}
        <StatCards />

        {/* Middle Section: Projection and Suggestions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <PortfolioProjection />
          <SmartSuggestions />
        </div>

        {/* Bottom Section: Activity and Allocation */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentActivity />
          <PortfolioAllocation />
        </div>
      </div>
    </div>
  );
}