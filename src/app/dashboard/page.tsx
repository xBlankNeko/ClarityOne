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
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Monitor your portfolio performance and get personalized insights</p>
        </div>

        {/* Current Profile Info */}
        <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 rounded-full p-2">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-blue-900">Active Profile: {currentProfile.name}</h3>
                <p className="text-sm text-blue-700">
                  {currentProfile.money} • {currentProfile.risk} Risk • {currentProfile.investmentGoal}
                </p>
              </div>
            </div>
            <Link 
              href="/clientprofiles"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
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