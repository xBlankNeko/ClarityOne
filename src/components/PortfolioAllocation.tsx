'use client';

import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface AllocationData {
  name: string;
  value: number;
  amount: number;
  color: string;
  breakdown?: { name: string; value: number; amount: number }[];
}

export default function PortfolioAllocation() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const allocationData: AllocationData[] = [
    {
      name: 'Equities',
      value: 45,
      amount: 4500000,
      color: '#3b82f6',
      breakdown: [
        { name: 'Tech Stocks', value: 25, amount: 2500000 },
        { name: 'Healthcare', value: 10, amount: 1000000 },
        { name: 'Financial', value: 10, amount: 1000000 }
      ]
    },
    {
      name: 'Bonds',
      value: 25,
      amount: 2500000,
      color: '#10b981',
      breakdown: [
        { name: 'Government Bonds', value: 15, amount: 1500000 },
        { name: 'Corporate Bonds', value: 8, amount: 800000 },
        { name: 'Municipal Bonds', value: 2, amount: 200000 }
      ]
    },
    {
      name: 'Cash',
      value: 15,
      amount: 1500000,
      color: '#f59e0b'
    },
    {
      name: 'Venture Capital',
      value: 10,
      amount: 1000000,
      color: '#8b5cf6',
      breakdown: [
        { name: 'Early Stage', value: 6, amount: 600000 },
        { name: 'Growth Stage', value: 4, amount: 400000 }
      ]
    },
    {
      name: 'Alternative Assets',
      value: 5,
      amount: 500000,
      color: '#ef4444',
      breakdown: [
        { name: 'Real Estate', value: 3, amount: 300000 },
        { name: 'Commodities', value: 2, amount: 200000 }
      ]
    }
  ];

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
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Portfolio Allocation</h3>
          {selectedCategory && (
            <div className="flex items-center mt-2">
              <button
                onClick={() => setSelectedCategory(null)}
                className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
              >
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to Overview
              </button>
              <span className="ml-2 text-sm text-gray-500">• {selectedCategory} Breakdown</span>
            </div>
          )}
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Total Portfolio</p>
          <p className="text-lg font-semibold text-gray-900">$10,000,000</p>
        </div>
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={displayData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={120}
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

      <div className="mt-6">
        <div className="grid grid-cols-2 gap-4">
          {displayData.map((item, index) => (
            <div key={item.name} className="flex items-center">
              <div 
                className="w-3 h-3 rounded-full mr-2"
                style={{ backgroundColor: item.color || getRandomColor(index) }}
              ></div>
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-900">{item.name}</span>
                  <span className="text-sm text-gray-600">{item.value}%</span>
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