'use client';

import { useState, useEffect } from 'react';
import { 
  PortfolioCustomization,
  getPortfolioCustomization,
  setPortfolioCustomization as savePortfolioCustomization,
  getPortfolioSizeLabel,
  getRiskProfileLabel,
  getAssetClassLabel,
  getInvestmentGoalLabel
} from '@/utils/portfolioCustomization';
import { useUserProfile } from '@/hooks/useUserProfile';

export default function Settings() {
  const { currentProfile, allProfiles, switchProfile, isClient } = useUserProfile();
  const [portfolioCustomization, setPortfolioCustomization] = useState<PortfolioCustomization>({
    portfolioSize: '',
    riskProfile: '',
    preferredAssetClasses: [],
    investmentGoal: ''
  });

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedData = getPortfolioCustomization();
    if (savedData) {
      setPortfolioCustomization(savedData);
    }
  }, []);

  // Save to localStorage whenever data changes
  useEffect(() => {
    savePortfolioCustomization(portfolioCustomization);
  }, [portfolioCustomization]);

  const handlePortfolioSizeChange = (value: string) => {
    setPortfolioCustomization(prev => ({ ...prev, portfolioSize: value }));
  };

  const handleRiskProfileChange = (value: string) => {
    setPortfolioCustomization(prev => ({ ...prev, riskProfile: value }));
  };

  const handleAssetClassToggle = (assetClass: string) => {
    setPortfolioCustomization(prev => ({
      ...prev,
      preferredAssetClasses: prev.preferredAssetClasses.includes(assetClass)
        ? prev.preferredAssetClasses.filter(item => item !== assetClass)
        : [...prev.preferredAssetClasses, assetClass]
    }));
  };

  const handleInvestmentGoalChange = (value: string) => {
    setPortfolioCustomization(prev => ({ ...prev, investmentGoal: value }));
  };

  const portfolioSizeOptions = [
    { value: '1M-2M', label: '$1M–$2M' },
    { value: '2M-5M', label: '$2M–$5M' },
    { value: '5M-10M', label: '$5M–$10M' },
    { value: '10M+', label: '$10M+' }
  ];

  const riskProfileOptions = [
    { value: 'conservative', label: 'Conservative' },
    { value: 'balanced', label: 'Balanced' },
    { value: 'aggressive', label: 'Aggressive' }
  ];

  const assetClassOptions = [
    { value: 'stocks', label: 'Stocks' },
    { value: 'bonds', label: 'Bonds' },
    { value: 'real-estate', label: 'Real Estate' },
    { value: 'crypto', label: 'Crypto' },
    { value: 'other', label: 'Other' }
  ];

  const investmentGoalOptions = [
    { value: 'growth', label: 'Growth' },
    { value: 'income', label: 'Income' },
    { value: 'preservation', label: 'Preservation' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Profile Settings</h1>
          <p className="text-gray-600">Customize your portfolio preferences and investment profile</p>
        </div>

        {/* User Profile Selection Section */}
        {isClient && (
          <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">User Profile</h3>
              <div className="flex items-center text-green-600">
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-sm font-medium">Active: {currentProfile.name}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {allProfiles.map((profile) => (
                <div
                  key={profile.id}
                  onClick={() => switchProfile(profile.id)}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                    profile.isActive
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold ${
                        profile.isActive ? 'bg-blue-500' : 'bg-gray-400'
                      }`}>
                        {profile.name.split(' ')[1]}
                      </div>
                      <div className="ml-3">
                        <h4 className="font-medium text-gray-900">{profile.name}</h4>
                        <p className="text-sm text-gray-500">
                          {profile.isActive ? 'Currently active' : 'Click to activate'}
                        </p>
                      </div>
                    </div>
                    {profile.isActive && (
                      <div className="text-blue-500">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <p className="text-sm text-gray-600">
                <strong>Current Profile:</strong> {currentProfile.name} - Portfolio settings below are specific to this profile.
              </p>
            </div>
          </div>
        )}

        {/* Portfolio Customization Section */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Portfolio Customization</h3>
            <div className="flex items-center text-blue-600">
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-medium">Personalized</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Portfolio Size */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Portfolio Size
              </label>
              <select
                value={portfolioCustomization.portfolioSize}
                onChange={(e) => handlePortfolioSizeChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="">Select portfolio size</option>
                {portfolioSizeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Risk Profile */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Risk Profile
              </label>
              <select
                value={portfolioCustomization.riskProfile}
                onChange={(e) => handleRiskProfileChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="">Select risk profile</option>
                {riskProfileOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Preferred Asset Classes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Asset Classes
              </label>
              <div className="space-y-2">
                {assetClassOptions.map((option) => (
                  <label key={option.value} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={portfolioCustomization.preferredAssetClasses.includes(option.value)}
                      onChange={() => handleAssetClassToggle(option.value)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2 text-sm text-gray-700">{option.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Investment Goal */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Investment Goal
              </label>
              <select
                value={portfolioCustomization.investmentGoal}
                onChange={(e) => handleInvestmentGoalChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option value="">Select investment goal</option>
                {investmentGoalOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h6 className="text-sm font-medium text-blue-800 mb-2">Current Profile Summary</h6>
            <div className="text-xs text-blue-700 space-y-1">
              <div>
                <strong>Portfolio Size:</strong> {portfolioCustomization.portfolioSize ? 
                  getPortfolioSizeLabel(portfolioCustomization.portfolioSize) : 
                  'Not selected'
                }
              </div>
              <div>
                <strong>Risk Profile:</strong> {portfolioCustomization.riskProfile ? 
                  getRiskProfileLabel(portfolioCustomization.riskProfile) : 
                  'Not selected'
                }
              </div>
              <div>
                <strong>Asset Classes:</strong> {portfolioCustomization.preferredAssetClasses.length > 0 ? 
                  portfolioCustomization.preferredAssetClasses.map(ac => 
                    getAssetClassLabel(ac)
                  ).join(', ') : 
                  'None selected'
                }
              </div>
              <div>
                <strong>Investment Goal:</strong> {portfolioCustomization.investmentGoal ? 
                  getInvestmentGoalLabel(portfolioCustomization.investmentGoal) : 
                  'Not selected'
                }
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}