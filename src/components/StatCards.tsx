'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';

interface StatCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
}

const StatCard = ({ title, value, icon, children }: StatCardProps) => (
  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-700">{title}</h3>
      {icon && <div className="text-blue-600">{icon}</div>}
    </div>
    {children || <p className="text-3xl font-bold text-gray-900">{value}</p>}
  </div>
);

const SentimentButton = ({ emoji, active, onClick }: { emoji: string; active: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`text-2xl p-3 rounded-full transition-all ${
      active 
        ? 'bg-blue-100 ring-2 ring-blue-500 shadow-md' 
        : 'bg-gray-50 hover:bg-gray-100 hover:shadow-sm'
    }`}
  >
    {emoji}
  </button>
);

export default function StatCards() {
  const [selectedSentiment, setSelectedSentiment] = useState<'happy' | 'neutral' | 'sad'>('neutral');
  const { currentProfile } = useProfile();

  // Generate profile-specific data based on current profile
  const getProfileData = () => {
    const baseValue = parseFloat(currentProfile.money.replace(/[$,]/g, ''));
    
    let monthlyReturn, netProfit;
    
    switch (currentProfile.id) {
      case 'profile1': // James - Conservative - $1.2M
        monthlyReturn = '+1.8%';
        netProfit = '+$156,240';
        break;
      case 'profile2': // Amelia - Balanced - $2.8M  
        monthlyReturn = '+2.4%';
        netProfit = '+$485,320';
        break;
      case 'profile3': // Alicia - Aggressive - $4.6M
        monthlyReturn = '+3.2%';
        netProfit = '+$892,150';
        break;
      default:
        monthlyReturn = '+2.4%';
        netProfit = '+$485,320';
    }

    return {
      portfolioValue: currentProfile.money,
      monthlyReturn,
      netProfit
    };
  };

  const profileData = getProfileData();

  const portfolioIcon = (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );

  const returnIcon = (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    </svg>
  );

  const profitIcon = (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
    </svg>
  );

  const sentimentIcon = (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <StatCard
        title="Total Portfolio Value"
        value={profileData.portfolioValue}
        icon={portfolioIcon}
      />
      
      <StatCard
        title="Monthly Return"
        value={profileData.monthlyReturn}
        icon={returnIcon}
      />
      
      <StatCard
        title="Net Profit YTD"
        value={profileData.netProfit}
        icon={profitIcon}
      />
      
      <StatCard
        title="Your Sentiment Today"
        value=""
        icon={sentimentIcon}
      >
        <div className="flex justify-center gap-4 mt-2">
          <SentimentButton
            emoji="😊"
            active={selectedSentiment === 'happy'}
            onClick={() => setSelectedSentiment('happy')}
          />
          <SentimentButton
            emoji="😐"
            active={selectedSentiment === 'neutral'}
            onClick={() => setSelectedSentiment('neutral')}
          />
          <SentimentButton
            emoji="😔"
            active={selectedSentiment === 'sad'}
            onClick={() => setSelectedSentiment('sad')}
          />
        </div>
      </StatCard>
    </div>
  );
}