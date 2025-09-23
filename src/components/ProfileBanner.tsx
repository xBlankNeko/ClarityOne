'use client';

import { useProfile } from '@/hooks/useProfile';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function ProfileBanner() {
  const { currentProfile } = useProfile();
  const [userStats, setUserStats] = useState({
    level: 1,
    xp: 0,
    nextLevelXP: 500,
    badges: 0,
    avatar: '👤'
  });

  useEffect(() => {
    // Load user stats from localStorage
    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      setUserStats({
        level: profile.level || 1,
        xp: profile.xp || 0,
        nextLevelXP: (profile.level || 1) * 500,
        badges: (profile.badges || []).length,
        avatar: profile.avatar || '👤'
      });
    }
  }, []);

  const getXPProgress = (): number => {
    const currentLevelXP = (userStats.level - 1) * 500;
    const progressXP = userStats.xp - currentLevelXP;
    const requiredXP = userStats.nextLevelXP - currentLevelXP;
    return (progressXP / requiredXP) * 100;
  };

  return (
    <div className="mb-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg p-6 text-white animate-fade-in hover-lift">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Enhanced Avatar with Level */}
          <div className="relative">
            <div className="bg-white bg-opacity-20 rounded-full p-3 text-2xl hover:bg-opacity-30 transition-all">
              {userStats.avatar}
            </div>
            {/* Level Badge */}
            <div className="absolute -bottom-1 -right-1 bg-yellow-500 text-yellow-900 rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold border-2 border-white">
              {userStats.level}
            </div>
          </div>
          
          <div>
            <h2 className="text-2xl font-bold">{currentProfile.name}</h2>
            <p className="text-blue-100">
              Portfolio Value: <span className="font-semibold">{currentProfile.money}</span>
            </p>
            
            {/* XP Progress Bar */}
            <div className="mt-2 flex items-center space-x-2">
              <span className="text-xs text-blue-200">Level {userStats.level}</span>
              <div className="bg-white bg-opacity-20 rounded-full h-2 w-24 progress-bar">
                <div 
                  className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getXPProgress()}%` }}
                />
              </div>
              <span className="text-xs text-blue-200">{userStats.xp}/{userStats.nextLevelXP}</span>
            </div>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex items-center space-x-6">
            {/* Badges Display */}
            <div className="text-center">
              <div className="text-2xl text-yellow-400 mb-1">🏆</div>
              <p className="text-sm text-blue-100">Badges</p>
              <p className="font-semibold">{userStats.badges}</p>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-blue-100">Risk Profile</p>
              <p className="font-semibold">{currentProfile.risk}</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-blue-100">Investment Goal</p>
              <p className="font-semibold">{currentProfile.investmentGoal}</p>
            </div>
            <Link 
              href="/achievements"
              className="bg-white bg-opacity-20 hover:bg-opacity-30 transition-colors px-4 py-2 rounded-lg font-medium hover-lift"
            >
              View Progress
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
              className="bg-white bg-opacity-20 px-2 py-1 rounded text-xs font-medium hover:bg-opacity-30 transition-colors"
            >
              {asset}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}