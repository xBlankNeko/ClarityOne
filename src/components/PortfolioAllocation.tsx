'use client';

import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useProfile } from '@/hooks/useProfile';

interface AllocationData {
  name: string;
  value: number;
  amount: number;
  color: string;
  breakdown?: { name: string; value: number; amount: number }[];
}

export default function PortfolioAllocation() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { currentProfile } = useProfile();

  // Generate profile-specific allocation data
  const getAllocationData = (): AllocationData[] => {
    const totalValue = parseFloat(currentProfile.money.replace(/[$,]/g, ''));
    
    // Different allocations based on risk profile and asset classes
    let baseAllocation: AllocationData[];
    
    switch (currentProfile.risk) {
      case 'Conservative':
        baseAllocation = [
          {
            name: 'Bonds',
            value: 50,
            amount: totalValue * 0.50,
            color: '#10b981',
            breakdown: [
              { name: 'Government Bonds', value: 30, amount: totalValue * 0.30 },
              { name: 'Corporate Bonds', value: 15, amount: totalValue * 0.15 },
              { name: 'Municipal Bonds', value: 5, amount: totalValue * 0.05 }
            ]
          },
          {
            name: 'Equities',
            value: 30,
            amount: totalValue * 0.30,
            color: '#3b82f6',
            breakdown: [
              { name: 'Large Cap Stocks', value: 20, amount: totalValue * 0.20 },
              { name: 'Dividend Stocks', value: 10, amount: totalValue * 0.10 }
            ]
          },
          {
            name: 'Cash',
            value: 20,
            amount: totalValue * 0.20,
            color: '#f59e0b'
          }
        ];
        break;
        
      case 'Balanced':
        baseAllocation = [
          {
            name: 'Equities',
            value: 45,
            amount: totalValue * 0.45,
            color: '#3b82f6',
            breakdown: [
              { name: 'Tech Stocks', value: 20, amount: totalValue * 0.20 },
              { name: 'Healthcare', value: 15, amount: totalValue * 0.15 },
              { name: 'Financial', value: 10, amount: totalValue * 0.10 }
            ]
          },
          {
            name: 'Real Estate',
            value: 25,
            amount: totalValue * 0.25,
            color: '#8b5cf6',
            breakdown: [
              { name: 'REITs', value: 15, amount: totalValue * 0.15 },
              { name: 'Direct Real Estate', value: 10, amount: totalValue * 0.10 }
            ]
          },
          {
            name: 'Bonds',
            value: 15,
            amount: totalValue * 0.15,
            color: '#10b981'
          },
          {
            name: 'Crypto',
            value: 10,
            amount: totalValue * 0.10,
            color: '#ef4444'
          },
          {
            name: 'Cash',
            value: 5,
            amount: totalValue * 0.05,
            color: '#f59e0b'
          }
        ];
        break;
        
      case 'Aggressive':
        baseAllocation = [
          {
            name: 'Equities',
            value: 50,
            amount: totalValue * 0.50,
            color: '#3b82f6',
            breakdown: [
              { name: 'Growth Stocks', value: 30, amount: totalValue * 0.30 },
              { name: 'Tech Stocks', value: 20, amount: totalValue * 0.20 }
            ]
          },
          {
            name: 'Crypto',
            value: 25,
            amount: totalValue * 0.25,
            color: '#ef4444',
            breakdown: [
              { name: 'Bitcoin', value: 15, amount: totalValue * 0.15 },
              { name: 'Altcoins', value: 10, amount: totalValue * 0.10 }
            ]
          },
          {
            name: 'Alternative Assets',
            value: 15,
            amount: totalValue * 0.15,
            color: '#8b5cf6',
            breakdown: [
              { name: 'Private Equity', value: 10, amount: totalValue * 0.10 },
              { name: 'Hedge Funds', value: 5, amount: totalValue * 0.05 }
            ]
          },
          {
            name: 'Venture Capital',
            value: 8,
            amount: totalValue * 0.08,
            color: '#a855f7'
          },
          {
            name: 'Cash',
            value: 2,
            amount: totalValue * 0.02,
            color: '#f59e0b'
          }
        ];
        break;
        
      default:
        baseAllocation = [];
    }
    
    return baseAllocation;
  };

  const allocationData = getAllocationData();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const CustomTooltip = ({ active, payload }: {
    active?: boolean;
    payload?: Array<{
      payload: {
        name: string;
        value: number;
        amount: number;
      };
    }>;
  }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-900">{data.name}</p>
          <p className="text-sm text-gray-600">
            {data.value}% • {formatCurrency(data.amount)}
          </p>
        </div>
      );
    }
    return null;
  };

  const handleCellClick = (data: AllocationData) => {
    if (data.breakdown) {
      setSelectedCategory(selectedCategory === data.name ? null : data.name);
    }
  };


  const getRandomColor = (index: number) => {
    const colors = ['#60a5fa', '#34d399', '#fbbf24', '#a78bfa', '#f87171', '#fb7185', '#4ade80', '#38bdf8'];
    return colors[index % colors.length];
  };

  const displayData = selectedCategory 
    ? allocationData.find(item => item.name === selectedCategory)?.breakdown?.map((item, index) => ({
        ...item,
        color: getRandomColor(index)
      })) || []
    : allocationData;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 lg:p-6">
      {/* Responsive header layout - stacks on mobile, side-by-side on desktop */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 lg:mb-6">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg lg:text-xl font-semibold text-gray-900">Portfolio Allocation</h3>
          {selectedCategory && (
            <div className="flex flex-col sm:flex-row sm:items-center mt-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
              >
                <svg className="w-4 h-4 mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Overview
              </button>
              <span className="sm:ml-2 text-sm text-gray-500 mt-1 sm:mt-0">• {selectedCategory} Breakdown</span>
            </div>
          )}
        </div>
        <div className="text-left sm:text-right flex-shrink-0">
          <p className="text-sm text-gray-500">Total Portfolio</p>
          <p className="text-base lg:text-lg font-semibold text-gray-900">{currentProfile.money}</p>
        </div>
      </div>

      {/* Responsive chart container - smaller height on mobile for better viewport usage */}
      <div className="h-64 sm:h-72 lg:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={displayData}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={100}
              paddingAngle={2}
              dataKey="value"
              onClick={!selectedCategory ? handleCellClick : undefined}
              className={!selectedCategory ? "cursor-pointer" : ""}
            >
              {displayData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.color || getRandomColor(index)} 
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Responsive legend grid - single column on mobile, two columns on larger screens */}
      <div className="mt-4 lg:mt-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
          {displayData.map((item, index) => (
            <div key={item.name} className="flex items-center">
              <div 
                className="w-3 h-3 rounded-full mr-2 flex-shrink-0"
                style={{ backgroundColor: item.color || getRandomColor(index) }}
              ></div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900 truncate">{item.name}</span>
                  <span className="text-sm text-gray-600 ml-2">{item.value}%</span>
                </div>
                <div className="text-xs text-gray-500">
                  {formatCurrency(item.amount)}
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {!selectedCategory && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-700">
              💡 <strong>Tip:</strong> Click on any category in the chart to see its breakdown
            </p>
          </div>
        )}
      </div>
    </div>
  );
}