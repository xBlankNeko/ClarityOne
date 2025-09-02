'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';

interface WatchItem {
  id: number;
  type: 'opportunity' | 'risk';
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  status: 'new' | 'ongoing' | 'resolved';
  impact: string;
  timeline: string;
  actionRequired: boolean;
  details?: string;
}

export default function PortfolioWatch() {
  const [activeTab, setActiveTab] = useState<'opportunities' | 'risks'>('opportunities');
  const [selectedItem, setSelectedItem] = useState<number | null>(null);
  const { currentProfile } = useProfile();

  // Generate profile-specific watch items
  const getWatchItems = (): WatchItem[] => {
    switch (currentProfile.risk) {
      case 'Conservative':
        return [
          // Opportunities for Conservative
          {
            id: 1,
            type: 'opportunity',
            title: 'Treasury Bill Ladder Extension',
            description: 'Current treasury bills maturing, opportunity to extend ladder',
            severity: 'medium',
            status: 'new',
            impact: 'Lock in current favorable rates',
            timeline: 'Next 14 days',
            actionRequired: true,
            details: 'Several treasury positions are maturing in the next two weeks. Current rates remain favorable for extending the ladder strategy.'
          },
          {
            id: 2,
            type: 'opportunity',
            title: 'Dividend Growth Stock Entry',
            description: 'High-quality dividend growth stocks at attractive valuations',
            severity: 'low',
            status: 'ongoing',
            impact: 'Increase income by 0.5-1.0%',
            timeline: 'Next 30 days',
            actionRequired: false,
            details: 'Several dividend aristocrats have pulled back to attractive entry points while maintaining strong fundamentals.'
          },
          // Risks for Conservative
          {
            id: 3,
            type: 'risk',
            title: 'Cash Drag on Returns',
            description: 'High cash allocation reducing overall portfolio returns',
            severity: 'medium',
            status: 'ongoing',
            impact: 'Opportunity cost of 2-3% annually',
            timeline: 'Should address within 60 days',
            actionRequired: true,
            details: 'Cash allocation is higher than optimal for current interest rate environment. Consider deploying into short-term bonds or CDs.'
          },
          {
            id: 4,
            type: 'risk',
            title: 'Inflation Protection Gap',
            description: 'Limited exposure to inflation-protected securities',
            severity: 'low',
            status: 'new',
            impact: 'Potential purchasing power erosion',
            timeline: 'Monitor over next quarter',
            actionRequired: false,
            details: 'Portfolio may benefit from small allocation to TIPS or I-bonds for inflation protection.'
          }
        ];
        
      case 'Balanced':
        return [
          // Opportunities for Balanced
          {
            id: 1,
            type: 'opportunity',
            title: 'Sector Rotation Signal',
            description: 'Healthcare sector showing strong momentum, tech showing signs of cooling',
            severity: 'medium',
            status: 'new',
            impact: 'Potential 8-12% gains in 6 months',
            timeline: '2-3 weeks optimal entry',
            actionRequired: true,
            details: 'Healthcare stocks have outperformed by 15% this quarter. Consider rotating 10-15% of tech holdings into healthcare ETFs or individual healthcare stocks.'
          },
          {
            id: 2,
            type: 'opportunity',
            title: 'Real Estate Market Entry',
            description: 'Commercial real estate showing signs of recovery',
            severity: 'medium',
            status: 'ongoing',
            impact: 'Diversification and income potential',
            timeline: 'Next 45 days',
            actionRequired: false,
            details: 'REIT valuations have stabilized and commercial real estate fundamentals are improving.'
          },
          // Risks for Balanced
          {
            id: 3,
            type: 'risk',
            title: 'Crypto Volatility Exposure',
            description: 'Cryptocurrency positions showing increased volatility',
            severity: 'medium',
            status: 'ongoing',
            impact: 'Portfolio volatility increase of 15-20%',
            timeline: 'Monitor closely',
            actionRequired: false,
            details: 'Crypto allocation is within target range but showing elevated volatility. Consider DCA strategy for new positions.'
          },
          {
            id: 4,
            type: 'risk',
            title: 'Geographic Concentration',
            description: 'Heavy weighting in US markets, limited international exposure',
            severity: 'low',
            status: 'ongoing',
            impact: 'Reduced diversification benefits',
            timeline: 'Address over next quarter',
            actionRequired: false,
            details: 'Portfolio is over-allocated to US markets. Consider increasing international and emerging market exposure.'
          }
        ];
        
      case 'Aggressive':
        return [
          // Opportunities for Aggressive
          {
            id: 1,
            type: 'opportunity',
            title: 'Private Equity Co-Investment',
            description: 'Exclusive co-investment opportunity in growth-stage company',
            severity: 'high',
            status: 'new',
            impact: 'Potential 3-5x returns over 5 years',
            timeline: 'Decision needed within 7 days',
            actionRequired: true,
            details: 'Direct investment opportunity alongside established PE firm in high-growth technology company with strong fundamentals.'
          },
          {
            id: 2,
            type: 'opportunity',
            title: 'DeFi Protocol Staking',
            description: 'High-yield staking opportunities in established DeFi protocols',
            severity: 'high',
            status: 'ongoing',
            impact: 'Potential 15-25% APY',
            timeline: 'Next 30 days',
            actionRequired: false,
            details: 'Several established DeFi protocols offering attractive staking yields with manageable smart contract risk.'
          },
          // Risks for Aggressive
          {
            id: 3,
            type: 'risk',
            title: 'Concentration Risk - Growth Stocks',
            description: 'High concentration in growth stocks creates volatility risk',
            severity: 'high',
            status: 'ongoing',
            impact: 'Potential 25-40% drawdown in market stress',
            timeline: 'Address within 30 days',
            actionRequired: true,
            details: 'Growth stock allocation exceeds target by 15%. Consider taking some profits and diversifying into value or defensive positions.'
          },
          {
            id: 4,
            type: 'risk',
            title: 'Crypto Regulatory Overhang',
            description: 'Regulatory uncertainty affecting crypto positions',
            severity: 'medium',
            status: 'ongoing',
            impact: 'Potential 20-50% impact on crypto holdings',
            timeline: 'Monitor developments',
            actionRequired: false,
            details: 'Ongoing regulatory discussions may impact crypto valuations. Stay informed on policy developments and consider position sizing.'
          },
          {
            id: 5,
            type: 'risk',
            title: 'Alternative Investment Liquidity',
            description: 'High allocation to illiquid alternative investments',
            severity: 'medium',
            status: 'new',
            impact: 'Limited access to 40% of portfolio',
            timeline: 'Long-term consideration',
            actionRequired: false,
            details: 'Alternative investments provide return potential but limit portfolio liquidity. Ensure adequate liquid reserves.'
          }
        ];
        
      default:
        return [];
    }
  };

  const watchItems = getWatchItems();

  const opportunities = watchItems.filter(item => item.type === 'opportunity');
  const risks = watchItems.filter(item => item.type === 'risk');

  const getSeverityColor = (severity: string, type: string) => {
    if (type === 'opportunity') {
      switch (severity) {
        case 'high':
          return 'bg-emerald-100 text-emerald-800 border-emerald-200';
        case 'medium':
          return 'bg-blue-100 text-blue-800 border-blue-200';
        case 'low':
          return 'bg-gray-100 text-gray-800 border-gray-200';
        default:
          return 'bg-gray-100 text-gray-800 border-gray-200';
      }
    } else {
      switch (severity) {
        case 'high':
          return 'bg-red-100 text-red-800 border-red-200';
        case 'medium':
          return 'bg-yellow-100 text-yellow-800 border-yellow-200';
        case 'low':
          return 'bg-gray-100 text-gray-800 border-gray-200';
        default:
          return 'bg-gray-100 text-gray-800 border-gray-200';
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ongoing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSeverityIcon = (severity: string, type: string) => {
    if (type === 'opportunity') {
      switch (severity) {
        case 'high':
          return (
            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
            </svg>
          );
        case 'medium':
          return (
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
        default:
          return (
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
      }
    } else {
      switch (severity) {
        case 'high':
          return (
            <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
        case 'medium':
          return (
            <svg className="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          );
        default:
          return (
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          );
      }
    }
  };

  const getItemsToShow = () => {
    return activeTab === 'opportunities' ? opportunities : risks;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Portfolio Watch</h3>
        <div className="flex items-center text-gray-600">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span className="text-sm font-medium">Real-time Monitoring</span>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('opportunities')}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'opportunities'
              ? 'bg-white text-blue-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Opportunities ({opportunities.length})
        </button>
        <button
          onClick={() => setActiveTab('risks')}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'risks'
              ? 'bg-white text-red-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Risks ({risks.length})
        </button>
      </div>

      {/* Content */}
      <div className="space-y-4">
        {getItemsToShow().map((item) => (
          <div
            key={item.id}
            className={`border border-gray-200 rounded-lg p-4 transition-all hover:shadow-md ${
              selectedItem === item.id ? 'ring-2 ring-blue-500 shadow-md' : ''
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 mt-1">
                  {getSeverityIcon(item.severity, item.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-semibold text-gray-900">{item.title}</h4>
                    {item.actionRequired && (
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full font-medium">
                        Action Required
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(item.severity, item.type)}`}>
                  {item.severity.charAt(0).toUpperCase() + item.severity.slice(1)} {item.type === 'opportunity' ? 'Potential' : 'Risk'}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                  {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-3 text-sm">
              <div>
                <span className="font-medium text-gray-700">Impact:</span>
                <span className="text-gray-600 ml-1">{item.impact}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Timeline:</span>
                <span className="text-gray-600 ml-1">{item.timeline}</span>
              </div>
            </div>

            {/* Expanded Details */}
            {selectedItem === item.id && item.details && (
              <div className="border-t border-gray-200 pt-3 mb-3">
                <p className="text-sm text-gray-600">{item.details}</p>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-2">
              <button
                onClick={() => setSelectedItem(selectedItem === item.id ? null : item.id)}
                className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-md hover:bg-gray-200 transition-colors"
              >
                {selectedItem === item.id ? 'Less Details' : 'View Details'}
              </button>
              
              {item.type === 'opportunity' && (
                <button className="px-3 py-1 bg-blue-600 text-white text-xs rounded-md hover:bg-blue-700 transition-colors">
                  Simulate
                </button>
              )}
              
              {item.actionRequired && item.status !== 'resolved' && (
                <button className="px-3 py-1 bg-green-600 text-white text-xs rounded-md hover:bg-green-700 transition-colors">
                  Take Action
                </button>
              )}
              
              {item.status !== 'resolved' && (
                <button className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-md hover:bg-gray-200 transition-colors">
                  Dismiss
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Summary Stats */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-lg font-semibold text-blue-600">{opportunities.filter(o => o.actionRequired).length}</div>
            <div className="text-blue-700">Active Opportunities</div>
          </div>
          <div className="text-center p-3 bg-red-50 rounded-lg">
            <div className="text-lg font-semibold text-red-600">{risks.filter(r => r.severity === 'high' && r.status !== 'resolved').length}</div>
            <div className="text-red-700">High Priority Risks</div>
          </div>
        </div>
      </div>
    </div>
  );
}