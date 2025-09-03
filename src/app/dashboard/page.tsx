"use client";

import type { Metadata } from "next";
import StatCards from "@/components/StatCards";
import PortfolioProjection from "@/components/PortfolioProjection";
import SmartSuggestions from "@/components/SmartSuggestions";
import RecentActivity from "@/components/RecentActivity";
import PortfolioAllocation from "@/components/PortfolioAllocation";
import { useProfile } from '@/hooks/useProfile';
import Link from 'next/link';

export default function Dashboard() {
  const { currentProfile } = useProfile();
  
  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="h-12 lg:h-0" />
      <div className="max-w-7xl mx-auto">
        {/* Header - responsive text sizes */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-sm lg:text-base text-gray-600">Monitor client portfolio performance and get personalized insights</p>
        </div>

        {/* Current Profile Info - responsive layout */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 rounded-full p-2 flex-shrink-0">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-blue-900 text-sm lg:text-base">Active Profile: {currentProfile.name}</h3>
                <p className="text-xs lg:text-sm text-blue-700 break-words">
                  {currentProfile.money} • {currentProfile.risk} Risk • {currentProfile.investmentGoal}
                </p>
              </div>
            </div>
            <Link 
              href="/clientprofiles"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium whitespace-nowrap"
            >
              Switch Profile →
            </Link>
          </div>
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