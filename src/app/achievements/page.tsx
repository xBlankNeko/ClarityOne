'use client';

import { useState, useEffect } from 'react';

interface UserProfile {
  name: string;
  level: number;
  xp: number;
  nextLevelXP: number;
  badges: string[];
  avatar: string;
  title: string;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlocked: boolean;
  requirement: string;
}

const AVATARS = [
  { id: 'default', name: 'Classic', emoji: '👤', unlockLevel: 1 },
  { id: 'investor', name: 'Smart Investor', emoji: '🤵', unlockLevel: 5 },
  { id: 'analyst', name: 'Financial Analyst', emoji: '👨‍💼', unlockLevel: 10 },
  { id: 'guru', name: 'Investment Guru', emoji: '🧙‍♂️', unlockLevel: 20 },
  { id: 'tycoon', name: 'Business Tycoon', emoji: '🤴', unlockLevel: 50 },
];

const BADGES: Badge[] = [
  {
    id: 'knowledge-seeker',
    name: 'Knowledge Seeker',
    description: 'Completed the onboarding quiz with 2+ correct answers',
    icon: '🏆',
    rarity: 'common',
    unlocked: false,
    requirement: 'Complete onboarding quiz'
  },
  {
    id: 'first-trade',
    name: 'First Trade',
    description: 'Made your first investment trade',
    icon: '💰',
    rarity: 'common',
    unlocked: false,
    requirement: 'Make first trade'
  },
  {
    id: 'diversifier',
    name: 'Diversifier',
    description: 'Invested in 5 different asset classes',
    icon: '📊',
    rarity: 'rare',
    unlocked: false,
    requirement: 'Invest in 5 asset classes'
  },
  {
    id: 'consistent-investor',
    name: 'Consistent Investor',
    description: 'Made trades for 7 consecutive days',
    icon: '📈',
    rarity: 'rare',
    unlocked: false,
    requirement: '7 days of trading'
  },
  {
    id: 'risk-taker',
    name: 'Risk Taker',
    description: 'Successfully navigated a high-risk investment',
    icon: '🎯',
    rarity: 'epic',
    unlocked: false,
    requirement: 'High-risk investment success'
  },
  {
    id: 'millionaire',
    name: 'Millionaire',
    description: 'Reached $1,000,000 portfolio value',
    icon: '💎',
    rarity: 'epic',
    unlocked: false,
    requirement: '$1M portfolio value'
  },
  {
    id: 'quiz-master',
    name: 'Quiz Master',
    description: 'Perfect score on 10 investment quizzes',
    icon: '🧠',
    rarity: 'legendary',
    unlocked: false,
    requirement: '10 perfect quiz scores'
  },
  {
    id: 'diamond-hands',
    name: 'Diamond Hands',
    description: 'Held investments through major market volatility',
    icon: '💎🙌',
    rarity: 'legendary',
    unlocked: false,
    requirement: 'Hold through volatility'
  }
];

export default function Achievements() {
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Investor',
    level: 1,
    xp: 250,
    nextLevelXP: 500,
    badges: ['knowledge-seeker', 'first-trade'],
    avatar: 'default',
    title: 'Novice Investor'
  });

  const [selectedAvatar, setSelectedAvatar] = useState('default');
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  useEffect(() => {
    // Load user profile from localStorage
    const saved = localStorage.getItem('userProfile');
    if (saved) {
      const profile = JSON.parse(saved);
      setUserProfile({
        name: profile.name || 'Investor',
        level: profile.level || 1,
        xp: profile.xp || 0,
        nextLevelXP: (profile.level || 1) * 500,
        badges: profile.badges || [],
        avatar: profile.avatar || 'default',
        title: getTitleForLevel(profile.level || 1)
      });
    }
  }, []);

  const getTitleForLevel = (level: number): string => {
    if (level >= 50) return 'Investment Legend';
    if (level >= 20) return 'Portfolio Master';
    if (level >= 10) return 'Senior Analyst';
    if (level >= 5) return 'Smart Investor';
    return 'Novice Investor';
  };

  const getXPProgress = (): number => {
    const currentLevelXP = (userProfile.level - 1) * 500;
    const progressXP = userProfile.xp - currentLevelXP;
    const requiredXP = userProfile.nextLevelXP - currentLevelXP;
    return (progressXP / requiredXP) * 100;
  };

  const getBadgesByRarity = (rarity: string) => {
    return BADGES.filter(badge => badge.rarity === rarity).map(badge => ({
      ...badge,
      unlocked: userProfile.badges.includes(badge.id)
    }));
  };

  const getRarityColor = (rarity: string): string => {
    switch (rarity) {
      case 'common': return 'text-gray-600 bg-gray-100';
      case 'rare': return 'text-blue-600 bg-blue-100';
      case 'epic': return 'text-purple-600 bg-purple-100';
      case 'legendary': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleAvatarChange = (avatarId: string) => {
    const avatar = AVATARS.find(a => a.id === avatarId);
    if (avatar && userProfile.level >= avatar.unlockLevel) {
      setUserProfile(prev => ({ ...prev, avatar: avatarId }));
      setSelectedAvatar(avatarId);
      
      // Save to localStorage
      const saved = localStorage.getItem('userProfile');
      if (saved) {
        const profile = JSON.parse(saved);
        profile.avatar = avatarId;
        localStorage.setItem('userProfile', JSON.stringify(profile));
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="h-12 lg:h-0" />
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Achievements</h1>
          <p className="text-sm lg:text-base text-gray-600">Track your progress and unlock rewards</p>
        </div>

        {/* Profile Card */}
        <div className="bg-gradient-to-r from-purple-500 to-blue-600 rounded-xl shadow-lg p-6 text-white mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              {/* Avatar */}
              <div 
                className="relative cursor-pointer group"
                onClick={() => setShowAvatarModal(true)}
              >
                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-3xl group-hover:bg-opacity-30 transition-colors">
                  {AVATARS.find(a => a.id === userProfile.avatar)?.emoji || '👤'}
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-xs font-bold">
                  {userProfile.level}
                </div>
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs font-medium">Change</span>
                </div>
              </div>

              {/* Profile Info */}
              <div>
                <h2 className="text-2xl font-bold">{userProfile.name}</h2>
                <p className="text-purple-100">{userProfile.title}</p>
                <div className="mt-2">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm">Level {userProfile.level}</span>
                    <div className="flex-1 bg-white bg-opacity-20 rounded-full h-2 min-w-32">
                      <div 
                        className="bg-white h-2 rounded-full transition-all duration-300"
                        style={{ width: `${getXPProgress()}%` }}
                      />
                    </div>
                    <span className="text-sm">{userProfile.xp}/{userProfile.nextLevelXP} XP</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="text-right">
              <div className="space-y-2">
                <div className="text-center">
                  <div className="text-2xl font-bold">{userProfile.badges.length}</div>
                  <div className="text-sm text-purple-100">Badges Earned</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{userProfile.level}</div>
                  <div className="text-sm text-purple-100">Current Level</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold">Top Badge Collectors</h3>
            <span className="text-sm text-gray-500">Weekly Leaderboard</span>
          </div>
          
          <div className="space-y-4">
            {[
              { rank: 1, name: 'Sarah Chen', badges: 12, level: 15, avatar: '👩‍💼', reward: 'Limited Edition Avatar Skin' },
              { rank: 2, name: 'Michael Rodriguez', badges: 10, level: 13, avatar: '👨‍💻', reward: '$50 CDC Voucher' },
              { rank: 3, name: 'Emily Watson', badges: 9, level: 12, avatar: '👩‍🔬', reward: '$25 CDC Voucher' },
              { rank: 4, name: userProfile.name, badges: userProfile.badges.length, level: userProfile.level, avatar: AVATARS.find(a => a.id === userProfile.avatar)?.emoji || '👤', reward: 'Keep climbing!' }
            ].map((player) => (
              <div key={player.rank} className={`flex items-center justify-between p-4 rounded-lg ${
                player.name === userProfile.name ? 'bg-blue-50 border-2 border-blue-200' : 'bg-gray-50'
              }`}>
                <div className="flex items-center space-x-4">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                    player.rank === 1 ? 'bg-yellow-500' :
                    player.rank === 2 ? 'bg-gray-400' :
                    player.rank === 3 ? 'bg-orange-500' : 'bg-blue-500'
                  }`}>
                    {player.rank}
                  </div>
                  <div className="text-2xl">{player.avatar}</div>
                  <div>
                    <div className="font-medium">{player.name}</div>
                    <div className="text-sm text-gray-500">Level {player.level}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">{player.badges} badges</div>
                  <div className="text-sm text-gray-500">{player.reward}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Badges by Rarity */}
        {['legendary', 'epic', 'rare', 'common'].map((rarity) => (
          <div key={rarity} className="bg-white rounded-xl shadow-lg p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold capitalize">{rarity} Badges</h3>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRarityColor(rarity)}`}>
                {getBadgesByRarity(rarity).filter(b => b.unlocked).length} / {getBadgesByRarity(rarity).length}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {getBadgesByRarity(rarity).map((badge) => (
                <div key={badge.id} className={`relative border rounded-xl p-4 transition-all ${
                  badge.unlocked 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-gray-200 bg-gray-50 opacity-60'
                }`}>
                  {badge.unlocked && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  
                  <div className="text-center">
                    <div className="text-3xl mb-2">{badge.icon}</div>
                    <h4 className="font-medium text-gray-900 mb-1">{badge.name}</h4>
                    <p className="text-sm text-gray-600 mb-2">{badge.description}</p>
                    <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${getRarityColor(rarity)}`}>
                      {rarity.toUpperCase()}
                    </div>
                    {!badge.unlocked && (
                      <div className="mt-2 text-xs text-gray-500">
                        🔒 {badge.requirement}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Avatar Selection Modal */}
        {showAvatarModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-semibold">Choose Your Avatar</h3>
                <button
                  onClick={() => setShowAvatarModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {AVATARS.map((avatar) => {
                  const isUnlocked = userProfile.level >= avatar.unlockLevel;
                  const isSelected = selectedAvatar === avatar.id;
                  
                  return (
                    <button
                      key={avatar.id}
                      onClick={() => isUnlocked && handleAvatarChange(avatar.id)}
                      disabled={!isUnlocked}
                      className={`relative p-4 border rounded-xl transition-all ${
                        isSelected
                          ? 'border-blue-500 bg-blue-50'
                          : isUnlocked
                            ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                            : 'border-gray-200 bg-gray-100 opacity-50 cursor-not-allowed'
                      }`}
                    >
                      <div className="text-4xl mb-2">{avatar.emoji}</div>
                      <div className="font-medium text-sm">{avatar.name}</div>
                      <div className="text-xs text-gray-500">Level {avatar.unlockLevel}</div>
                      
                      {!isUnlocked && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-2xl">🔒</span>
                        </div>
                      )}
                      
                      {isSelected && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowAvatarModal(false)}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}