'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';

interface OpportunityData {
  id: number;
  title: string;
  yield: string;
  userMatch: number; // percentage match
  marketContext: string;
  timing: string;
  impact: {
    value: string;
    level: 'low' | 'medium' | 'high';
  };
  risk: {
    level: 'low' | 'medium' | 'high';
    description: string;
  };
  esgExposure: number; // percentage
  personalFit: string;
  badge?: 'new' | 'trending' | null;
  details: {
    description: string;
    investmentAmount: string;
    timeline: string;
    expectedReturn: string;
  };
}

export default function OpportunityRadar() {
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const { currentProfile } = useProfile();

  // Generate profile-specific opportunities
  const getOpportunities = (): OpportunityData[] => {
    switch (currentProfile.risk) {
      case 'Conservative':
        return [
          {
            id: 1,
            title: "Government Bond Ladder",
            yield: "3.8%",
            userMatch: 95,
            marketContext: "Fed rate stability creates safe opportunities",
            timing: "Next 45 days",
            impact: {
              value: "Ultra-low risk with steady returns",
              level: 'medium'
            },
            risk: {
              level: 'low',
              description: "Government-backed securities"
            },
            esgExposure: 75,
            personalFit: "Perfect for preservation strategy",
            badge: 'trending',
            details: {
              description: "A conservative bond ladder focusing on government securities with guaranteed returns.",
              investmentAmount: "$200K - $800K",
              timeline: "1-5 years",
              expectedReturn: "3.8% - 4.2% annually"
            }
          },
          {
            id: 2,
            title: "Dividend Aristocrat ETF",
            yield: "4.2%",
            userMatch: 88,
            marketContext: "Stable companies with 25+ years of dividend growth",
            timing: "Next 30 days",
            impact: {
              value: "Consistent income stream",
              level: 'medium'
            },
            risk: {
              level: 'low',
              description: "Blue-chip dividend-paying stocks"
            },
            esgExposure: 60,
            personalFit: "Aligns with income preservation goals",
            badge: null,
            details: {
              description: "Invest in companies with long track records of dividend growth and stability.",
              investmentAmount: "$300K - $600K",
              timeline: "Long-term hold",
              expectedReturn: "4.2% - 5.0% dividend yield"
            }
          }
        ];
        
      case 'Balanced':
        return [
          {
            id: 1,
            title: "ESG Bond Ladder",
            yield: "4.2%",
            userMatch: 92,
            marketContext: "Fed rate pause creates favorable conditions",
            timing: "Next 30 days",
            impact: {
              value: "Reduced portfolio risk by 15%",
              level: 'high'
            },
            risk: {
              level: 'low',
              description: "Low credit risk with ESG compliance"
            },
            esgExposure: 85,
            personalFit: "Improves diversification by +2 sectors",
            badge: 'trending',
            details: {
              description: "A structured bond ladder focusing on ESG-compliant securities with staggered maturity dates.",
              investmentAmount: "$500K - $1.5M",
              timeline: "6 months to 5 years",
              expectedReturn: "4.2% - 5.1% annually"
            }
          },
          {
            id: 2,
            title: "Real Estate Diversification",
            yield: "6.8%",
            userMatch: 85,
            marketContext: "Commercial real estate showing recovery",
            timing: "Next 14 days",
            impact: {
              value: "Portfolio diversification into hard assets",
              level: 'high'
            },
            risk: {
              level: 'medium',
              description: "Real estate market volatility"
            },
            esgExposure: 70,
            personalFit: "Balances growth with stability",
            badge: 'new',
            details: {
              description: "Diversify into real estate through REITs and direct property investment.",
              investmentAmount: "$400K - $1.2M",
              timeline: "3-7 years",
              expectedReturn: "6.8% - 8.5% projected"
            }
          },
          {
            id: 3,
            title: "Crypto Allocation Strategy",
            yield: "12.5%",
            userMatch: 78,
            marketContext: "Crypto market showing institutional adoption",
            timing: "Next 60 days",
            impact: {
              value: "High growth potential with managed risk",
              level: 'medium'
            },
            risk: {
              level: 'medium',
              description: "Cryptocurrency volatility"
            },
            esgExposure: 40,
            personalFit: "Small allocation for growth exposure",
            badge: null,
            details: {
              description: "Strategic crypto allocation with focus on established coins and DeFi protocols.",
              investmentAmount: "$100K - $400K",
              timeline: "1-3 years",
              expectedReturn: "12.5% - 25% projected (high volatility)"
            }
          }
        ];
        
      case 'Aggressive':
        return [
          {
            id: 1,
            title: "Growth Stock Concentration",
            yield: "18.5%",
            userMatch: 96,
            marketContext: "AI and tech innovation driving growth",
            timing: "Next 14 days",
            impact: {
              value: "Potential 25-40% upside in 18 months",
              level: 'high'
            },
            risk: {
              level: 'high',
              description: "High volatility and concentration risk"
            },
            esgExposure: 55,
            personalFit: "Perfect for aggressive growth strategy",
            badge: 'trending',
            details: {
              description: "Concentrated positions in high-growth technology and innovation companies.",
              investmentAmount: "$800K - $2M",
              timeline: "1-3 years",
              expectedReturn: "18.5% - 35% projected"
            }
          },
          {
            id: 2,
            title: "Alternative Investment Fund",
            yield: "22.8%",
            userMatch: 89,
            marketContext: "Private markets offering premium returns",
            timing: "Next 30 days",
            impact: {
              value: "Access to exclusive investment opportunities",
              level: 'high'
            },
            risk: {
              level: 'high',
              description: "Illiquidity and high minimum investment"
            },
            esgExposure: 35,
            personalFit: "Leverages high risk tolerance",
            badge: 'new',
            details: {
              description: "Private equity and hedge fund opportunities with institutional-grade returns.",
              investmentAmount: "$1M - $3M",
              timeline: "5-10 years",
              expectedReturn: "22.8% - 30% annually"
            }
          },
          {
            id: 3,
            title: "Crypto Portfolio Expansion",
            yield: "35.2%",
            userMatch: 92,
            marketContext: "DeFi protocols and next-gen blockchain adoption",
            timing: "Next 45 days",
            impact: {
              value: "Exponential growth potential",
              level: 'high'
            },
            risk: {
              level: 'high',
              description: "Extreme volatility and regulatory risk"
            },
            esgExposure: 25,
            personalFit: "Matches aggressive risk appetite",
            badge: 'trending',
            details: {
              description: "Advanced cryptocurrency strategies including DeFi, staking, and emerging protocols.",
              investmentAmount: "$500K - $1.5M",
              timeline: "6 months to 3 years",
              expectedReturn: "35.2% - 80% projected (extreme volatility)"
            }
          }
        ];
        
      default:
        return [];
    }
  };

  const opportunities = getOpportunities();

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'text-green-700 bg-green-100 border-green-200';
      case 'medium':
        return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'high':
        return 'text-red-700 bg-red-100 border-red-200';
      default:
        return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  const getImpactColor = (level: string) => {
    switch (level) {
      case 'high':
        return 'text-emerald-700 bg-emerald-100';
      case 'medium':
        return 'text-blue-700 bg-blue-100';
      case 'low':
        return 'text-gray-700 bg-gray-100';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'new':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'trending':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskIcon = (level: string) => {
    switch (level) {
      case 'low':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'medium':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case 'high':
        return (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      default:
        return null;
    }
  };

  const toggleExpanded = (id: number) => {
    setExpandedCard(expandedCard === id ? null : id);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Opportunity Radar</h3>
        <div className="flex items-center text-blue-600">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span className="text-sm font-medium">AI Powered</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {opportunities.map((opportunity) => (
          <div
            key={opportunity.id}
            className={`bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-200 p-6 transition-all duration-300 hover:shadow-lg ${
              expandedCard === opportunity.id ? 'ring-2 ring-blue-500 shadow-lg' : ''
            }`}
          >
            {/* Header with Badge */}
            <div className="flex items-start justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900 line-clamp-2">{opportunity.title}</h4>
              {opportunity.badge && (
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getBadgeColor(opportunity.badge)}`}>
                  {opportunity.badge.toUpperCase()}
                </span>
              )}
            </div>

            {/* Yield and Match */}
            <div className="flex items-center justify-between mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{opportunity.yield}</div>
                <div className="text-xs text-gray-500">Expected Yield</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{opportunity.userMatch}%</div>
                <div className="text-xs text-gray-500">Match Score</div>
              </div>
            </div>

            {/* Market Context & Timing */}
            <div className="space-y-2 mb-4">
              <div className="text-sm">
                <span className="font-medium text-gray-700">Context:</span>
                <span className="text-gray-600 ml-1">{opportunity.marketContext}</span>
              </div>
              <div className="text-sm">
                <span className="font-medium text-gray-700">Timing:</span>
                <span className="text-gray-600 ml-1">{opportunity.timing}</span>
              </div>
            </div>

            {/* Impact & Risk */}
            <div className="space-y-3 mb-4">
              <div className={`px-3 py-2 rounded-lg ${getImpactColor(opportunity.impact.level)}`}>
                <div className="text-sm font-medium">Impact</div>
                <div className="text-xs">{opportunity.impact.value}</div>
              </div>
              <div className={`px-3 py-2 rounded-lg border ${getRiskColor(opportunity.risk.level)} flex items-center`}>
                {getRiskIcon(opportunity.risk.level)}
                <div className="ml-2">
                  <div className="text-sm font-medium">Risk: {opportunity.risk.level}</div>
                  <div className="text-xs">{opportunity.risk.description}</div>
                </div>
              </div>
            </div>

            {/* ESG Exposure */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="font-medium text-gray-700">ESG Exposure</span>
                <span className="text-gray-600">{opportunity.esgExposure}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${opportunity.esgExposure}%` }}
                ></div>
              </div>
            </div>

            {/* Personal Fit */}
            <div className="mb-4 p-3 bg-blue-50 rounded-lg">
              <div className="text-sm font-medium text-blue-800 mb-1">Personal Fit</div>
              <div className="text-xs text-blue-700">{opportunity.personalFit}</div>
            </div>

            {/* Expanded Details */}
            {expandedCard === opportunity.id && (
              <div className="border-t border-gray-200 pt-4 space-y-3">
                <p className="text-sm text-gray-600">{opportunity.details.description}</p>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Investment:</span>
                    <span className="text-gray-600 ml-1">{opportunity.details.investmentAmount}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Timeline:</span>
                    <span className="text-gray-600 ml-1">{opportunity.details.timeline}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Expected Return:</span>
                    <span className="text-gray-600 ml-1">{opportunity.details.expectedReturn}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-2 mt-4">
              <button
                onClick={() => toggleExpanded(opportunity.id)}
                className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition-colors"
              >
                {expandedCard === opportunity.id ? 'Less Info' : 'More Info'}
              </button>
              <button className="px-3 py-2 bg-gray-100 text-gray-700 text-sm rounded-md hover:bg-gray-200 transition-colors">
                Simulate
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}