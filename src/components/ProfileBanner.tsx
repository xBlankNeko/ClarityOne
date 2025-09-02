'use client';

import { useProfile } from '@/hooks/useProfile';
import Link from 'next/link';

export default function ProfileBanner() {
  const { currentProfile } = useProfile();

  return (
    <div className="mb-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="bg-white bg-opacity-20 rounded-full p-3">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{currentProfile.name}</h2>
            <p className="text-blue-100">
              Portfolio Value: <span className="font-semibold">{currentProfile.money}</span>
            </p>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center space-x-6">
            <div className="text-center">
              <p className="text-sm text-blue-100">Risk Profile</p>
              <p className="font-semibold">{currentProfile.risk}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-blue-100">Investment Goal</p>
              <p className="font-semibold">{currentProfile.investmentGoal}</p>
            </div>
            <Link 
              href="/setting"
              className="bg-white bg-opacity-20 hover:bg-opacity-30 transition-colors px-4 py-2 rounded-lg font-medium"
            >
              Switch Profile
            </Link>
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center space-x-2">
        <span className="text-sm text-blue-100">Asset Classes:</span>
        <div className="flex space-x-2">
          {currentProfile.assetClasses.map((asset, index) => (
            <span 
              key={index}
              className="bg-white bg-opacity-20 px-2 py-1 rounded text-xs font-medium"
            >
              {asset}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}