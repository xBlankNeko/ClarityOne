'use client';

import { useUserProfile } from "@/hooks/useUserProfile";
import StatCards from "@/components/StatCards";
import PortfolioProjection from "@/components/PortfolioProjection";
import SmartSuggestions from "@/components/SmartSuggestions";
import RecentActivity from "@/components/RecentActivity";
import PortfolioAllocation from "@/components/PortfolioAllocation";

export default function Dashboard() {
  const { currentProfile, isClient } = useUserProfile();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            {isClient && (
              <div className="flex items-center text-blue-600 bg-blue-50 px-3 py-1 rounded-lg">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-sm font-medium">{currentProfile.name}</span>
              </div>
            )}
          </div>
          <p className="text-gray-600">Monitor your portfolio performance and get personalized insights</p>
        </div>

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