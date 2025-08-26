'use client';

import { useState } from 'react';

interface MetricData {
  name: string;
  value: number;
  maxValue: number;
  description: string;
  suggestion?: string;
  trend: {
    direction: 'up' | 'down' | 'stable';
    percentage: number;
  };
}

export default function PortfolioHealthScore() {
  const [showTooltip, setShowTooltip] = useState<string | null>(null);
  
  const overallScore = 78;
  const previousScore = 74;
  const scoreChange = overallScore - previousScore;

  const metrics: MetricData[] = [
    {
      name: "Diversification Index",
      value: 82,
      maxValue: 100,
      description: "Measures how well your portfolio is spread across different asset classes, sectors, and geographies to reduce risk.",
      suggestion: "Consider adding emerging market exposure to improve geographic diversification.",
      trend: {
        direction: 'up',
        percentage: 3.2
      }
    },
    {
      name: "Risk-Return Ratio",
      value: 75,
      maxValue: 100,
      description: "Evaluates the balance between potential returns and the level of risk taken. Higher scores indicate better risk-adjusted returns.",
      suggestion: "Portfolio is well-balanced. Consider small allocation to alternative investments.",
      trend: {
        direction: 'up',
        percentage: 1.8
      }
    },
    {
      name: "Cash Allocation",
      value: 68,
      maxValue: 100,
      description: "Assesses whether your cash position is optimal for your investment strategy and market conditions.",
      suggestion: "Current 18% cash allocation is high. Consider deploying excess cash into bond ladder strategy.",
      trend: {
        direction: 'down',
        percentage: 5.4
      }
    }
  ];

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };



  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'up':
        return (
          <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        );
      case 'down':
        return (
          <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
          </svg>
        );
      case 'stable':
        return (
          <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getMetricColor = (value: number, maxValue: number) => {
    const percentage = (value / maxValue) * 100;
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const CircularProgress = ({ percentage, size = 120, strokeWidth = 8 }: { 
    percentage: number; 
    size?: number; 
    strokeWidth?: number; 
  }) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative inline-flex items-center justify-center">
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            className="text-gray-200"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className={`transition-all duration-1000 ease-out ${
              percentage >= 80 ? 'text-green-500' : 
              percentage >= 60 ? 'text-yellow-500' : 'text-red-500'
            }`}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className={`text-3xl font-bold ${getScoreColor(percentage)}`}>
              {percentage}
            </div>
            <div className="text-sm text-gray-500">/ 100</div>
          </div>
        </div>
      </div>
    );
  };



  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Portfolio Health Score</h3>
        <div className="flex items-center space-x-2">
          {scoreChange > 0 ? (
            <div className="flex items-center text-green-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
              <span className="text-sm font-medium">+{scoreChange} this month</span>
            </div>
          ) : (
            <div className="flex items-center text-red-600">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
              <span className="text-sm font-medium">{scoreChange} this month</span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Overall Score Circle */}
        <div className="flex flex-col items-center justify-center">
          <CircularProgress percentage={overallScore} />
          <div className="mt-4 text-center">
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Overall Health Score</h4>
            <p className="text-sm text-gray-600 max-w-xs">
              Your portfolio is performing well with room for optimization in cash allocation.
            </p>
          </div>
        </div>

        {/* Sub-metrics */}
        <div className="space-y-6">
          {metrics.map((metric) => (
            <div key={metric.name} className="relative">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <h5 className="text-sm font-medium text-gray-900">{metric.name}</h5>
                  <button
                    className="ml-2 text-gray-400 hover:text-gray-600"
                    onMouseEnter={() => setShowTooltip(metric.name)}
                    onMouseLeave={() => setShowTooltip(null)}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
                <div className="flex items-center space-x-2">
                  {getTrendIcon(metric.trend.direction)}
                  <span className={`text-xs font-medium ${
                    metric.trend.direction === 'up' ? 'text-green-600' : 
                    metric.trend.direction === 'down' ? 'text-red-600' : 'text-gray-600'
                  }`}>
                    {metric.trend.direction === 'up' ? '+' : metric.trend.direction === 'down' ? '-' : ''}
                    {metric.trend.percentage}%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center space-x-3">
                <div className="flex-1">
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all duration-1000 ease-out ${getMetricColor(metric.value, metric.maxValue)}`}
                      style={{ width: `${(metric.value / metric.maxValue) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-sm font-semibold text-gray-900 min-w-[3rem] text-right">
                  {metric.value}/{metric.maxValue}
                </div>
              </div>

              {/* Suggestion */}
              {metric.value < 75 && metric.suggestion && (
                <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-yellow-800">
                    <span className="font-medium">Suggestion:</span> {metric.suggestion}
                  </p>
                </div>
              )}

              {/* Tooltip */}
              {showTooltip === metric.name && (
                <div className="absolute z-10 top-8 left-0 w-64 p-3 bg-gray-900 text-white text-xs rounded-lg shadow-lg">
                  <p>{metric.description}</p>
                  <div className="absolute -top-1 left-4 w-2 h-2 bg-gray-900 rotate-45"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Action Suggestions */}
      {overallScore < 85 && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h6 className="text-sm font-medium text-blue-800 mb-2">Recommended Actions</h6>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Deploy excess cash using the ESG Bond Ladder opportunity</li>
            <li>• Consider adding emerging market ETF for better diversification</li>
            <li>• Review and rebalance sector allocations quarterly</li>
          </ul>
        </div>
      )}
    </div>
  );
}