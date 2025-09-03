'use client';

import { useProfile } from '@/hooks/useProfile';
import { PREDEFINED_PROFILES } from '@/utils/profileManagement';

export default function Settings() {
  const { currentProfile, updateProfile } = useProfile();

  const handleProfileChange = (profileId: string) => {
    updateProfile(profileId);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
      <div className="h-12 lg:h-0" />
      <div className="max-w-7xl mx-auto">
        {/* Header - responsive typography */}
        <div className="mb-6 lg:mb-8">
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">Profile Settings</h1>
          <p className="text-sm lg:text-base text-gray-600">Select and view your investment profile</p>
        </div>

        {/* Profile Selector Section */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-4 lg:p-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h3 className="text-lg lg:text-xl font-semibold text-gray-900">Profile Selection</h3>
            <div className="flex items-center text-blue-600">
              <svg className="w-5 h-5 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-sm font-medium">Active Profile</span>
            </div>
          </div>

          {/* Profile Selection - responsive grid */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Choose Your Investment Profile
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {PREDEFINED_PROFILES.map((profile) => (
                <div
                  key={profile.id}
                  onClick={() => handleProfileChange(profile.id)}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    currentProfile.id === profile.id
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-900">{profile.name}</h4>
                    {currentProfile.id === profile.id && (
                      <span className="text-blue-600">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 space-y-1">
                    <div><strong>Money:</strong> {profile.money}</div>
                    <div><strong>Risk:</strong> {profile.risk}</div>
                    <div><strong>Goal:</strong> {profile.investmentGoal}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Selected Profile Details */}
        <div className="bg-white rounded-xl shadow-md border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-gray-900">Current Profile Details</h3>
            <div className="flex items-center text-green-600">
              <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium">Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Profile Overview */}
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">{currentProfile.name}</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Portfolio Value</span>
                    <span className="text-lg font-semibold text-green-600">{currentProfile.money}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Risk Profile</span>
                    <span className="text-sm font-medium text-gray-900">{currentProfile.risk}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm font-medium text-gray-700">Investment Goal</span>
                    <span className="text-sm font-medium text-gray-900">{currentProfile.investmentGoal}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Asset Classes */}
            <div className="space-y-4">
              <div>
                <h4 className="text-lg font-medium text-gray-900 mb-4">Asset Classes</h4>
                <div className="space-y-2">
                  {currentProfile.assetClasses.map((assetClass, index) => (
                    <div
                      key={index}
                      className="flex items-center p-3 bg-blue-50 border border-blue-200 rounded-lg"
                    >
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      <span className="text-sm font-medium text-blue-900">{assetClass}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Profile Summary */}
          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h6 className="text-sm font-medium text-green-800 mb-2">Profile Summary</h6>
            <p className="text-sm text-green-700">
              <strong>{currentProfile.name}</strong> is configured with a <strong>{currentProfile.money}</strong> portfolio 
              using a <strong>{currentProfile.risk.toLowerCase()}</strong> risk approach, 
              focusing on <strong>{currentProfile.investmentGoal.toLowerCase()}</strong> through 
              investments in <strong>{currentProfile.assetClasses.join(', ')}</strong>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}