'use client';

import { useProfile } from '@/hooks/useProfile';

export default function SmartSuggestions() {
  const { currentProfile } = useProfile();

  // Generate profile-specific suggestions
  const getSuggestions = () => {
    const baseValue = parseFloat(currentProfile.money.replace(/[$,]/g, ''));
    
    switch (currentProfile.risk) {
      case 'Conservative':
        return [
          {
            id: 1,
            title: "Government Bond Ladder",
            reason: "Fed rate stability + security focus detected",
            impact: "Potential 3.8% yield with minimal risk",
            urgency: "medium",
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )
          },
          {
            id: 2,
            title: "Dividend Aristocrat ETF",
            reason: "Focus on stable income and preservation",
            impact: "Consistent 4.2% dividend yield",
            urgency: "low",
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            )
          }
        ];
        
      case 'Balanced':
        return [
          {
            id: 1,
            title: "ESG Bond Ladder",
            reason: "Fed rate pause + 20% idle cash detected",
            impact: "Potential 4.2% yield with reduced risk",
            urgency: "high",
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )
          },
          {
            id: 2,
            title: "Real Estate Diversification",
            reason: "Portfolio shows strong equity performance",
            impact: "Add stability with REIT allocation",
            urgency: "medium",
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
              </svg>
            )
          },
          {
            id: 3,
            title: "Crypto Allocation Review",
            reason: "Current crypto exposure at optimal level",
            impact: "Consider DCA strategy for volatility",
            urgency: "low",
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            )
          }
        ];
        
      case 'Aggressive':
        return [
          {
            id: 1,
            title: "Growth Stock Concentration",
            reason: "Market momentum + risk appetite alignment",
            impact: "Potential 15-25% upside in 12 months",
            urgency: "high",
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            )
          },
          {
            id: 2,
            title: "Alternative Investment Entry",
            reason: "High risk tolerance + large portfolio",
            impact: "Access to private equity/hedge funds",
            urgency: "medium",
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            )
          },
          {
            id: 3,
            title: "Crypto Portfolio Expansion",
            reason: "Strong performance + high risk appetite",
            impact: "Potential for significant gains",
            urgency: "medium",
            icon: (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            )
          }
        ];
        
      default:
        return [];
    }
  };

  const suggestions = getSuggestions();

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 h-96">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Smart Suggestions</h3>
        <div className="flex items-center text-blue-600">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span className="text-sm font-medium">AI Powered</span>
        </div>
      </div>
      
      <div className="space-y-4 overflow-y-auto h-72">
        {suggestions.map((suggestion) => (
          <div key={suggestion.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center">
                <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mr-3">
                  {suggestion.icon}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{suggestion.title}</h4>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getUrgencyColor(suggestion.urgency)}`}>
                    {suggestion.urgency.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
            
            <div className="ml-13">
              <p className="text-sm text-gray-600 mb-2">
                <span className="font-medium text-gray-800">Reason:</span> {suggestion.reason}
              </p>
              <p className="text-sm text-gray-600 mb-3">
                <span className="font-medium text-gray-800">Impact:</span> {suggestion.impact}
              </p>
              
              <div className="flex space-x-2">
                <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors">
                  Review
                </button>
                <button className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-md hover:bg-gray-200 transition-colors">
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}