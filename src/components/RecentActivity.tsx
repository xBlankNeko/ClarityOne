'use client';

import { useState } from 'react';
import { useProfile } from '@/hooks/useProfile';

interface ActivityItem {
  id: number;
  date: string;
  category: string;
  description: string;
  impact: {
    amount: number;
    percentage: number;
    type: 'positive' | 'negative' | 'neutral';
  };
  status: 'completed' | 'pending' | 'failed';
}

export default function RecentActivity() {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const { currentProfile } = useProfile();

  // Generate profile-specific recent activity data
  const getActivities = (): ActivityItem[] => {
    const baseValue = parseFloat(currentProfile.money.replace(/[$,]/g, ''));
    
    switch (currentProfile.risk) {
      case 'Conservative':
        return [
          {
            id: 1,
            date: '2024-01-15',
            category: 'Dividend',
            description: 'Received dividend from dividend aristocrat ETF',
            impact: { amount: Math.round(baseValue * 0.008), percentage: 0.8, type: 'positive' },
            status: 'completed'
          },
          {
            id: 2,
            date: '2024-01-14',
            category: 'Trade',
            description: 'Purchased government bonds',
            impact: { amount: Math.round(baseValue * 0.05), percentage: 5.0, type: 'positive' },
            status: 'completed'
          },
          {
            id: 3,
            date: '2024-01-13',
            category: 'Rebalance',
            description: 'Conservative portfolio rebalancing',
            impact: { amount: Math.round(baseValue * -0.002), percentage: -0.2, type: 'negative' },
            status: 'completed'
          }
        ];
        
      case 'Balanced':
        return [
          {
            id: 1,
            date: '2024-01-15',
            category: 'Trade',
            description: 'Purchased REIT shares for diversification',
            impact: { amount: Math.round(baseValue * 0.015), percentage: 1.5, type: 'positive' },
            status: 'completed'
          },
          {
            id: 2,
            date: '2024-01-14',
            category: 'Dividend',
            description: 'Real estate dividend distribution',
            impact: { amount: Math.round(baseValue * 0.006), percentage: 0.6, type: 'positive' },
            status: 'completed'
          },
          {
            id: 3,
            date: '2024-01-13',
            category: 'Trade',
            description: 'Added small crypto position',
            impact: { amount: Math.round(baseValue * 0.008), percentage: 0.8, type: 'positive' },
            status: 'pending'
          },
          {
            id: 4,
            date: '2024-01-12',
            category: 'Rebalance',
            description: 'Portfolio rebalancing across asset classes',
            impact: { amount: Math.round(baseValue * -0.003), percentage: -0.3, type: 'negative' },
            status: 'completed'
          }
        ];
        
      case 'Aggressive':
        return [
          {
            id: 1,
            date: '2024-01-15',
            category: 'Trade',
            description: 'Increased crypto position in DeFi tokens',
            impact: { amount: Math.round(baseValue * 0.035), percentage: 3.5, type: 'positive' },
            status: 'completed'
          },
          {
            id: 2,
            date: '2024-01-14',
            category: 'Trade',
            description: 'Entered growth stock position',
            impact: { amount: Math.round(baseValue * 0.028), percentage: 2.8, type: 'positive' },
            status: 'completed'
          },
          {
            id: 3,
            date: '2024-01-13',
            category: 'Trade',
            description: 'Private equity investment commitment',
            impact: { amount: Math.round(baseValue * 0.045), percentage: 4.5, type: 'positive' },
            status: 'pending'
          },
          {
            id: 4,
            date: '2024-01-12',
            category: 'Trade',
            description: 'Sold underperforming positions',
            impact: { amount: Math.round(baseValue * -0.015), percentage: -1.5, type: 'negative' },
            status: 'completed'
          },
          {
            id: 5,
            date: '2024-01-11',
            category: 'Fee',
            description: 'Alternative investment management fee',
            impact: { amount: Math.round(baseValue * -0.002), percentage: -0.2, type: 'negative' },
            status: 'completed'
          }
        ];
        
      default:
        return [];
    }
  };

  const activities = getActivities();

  const filteredActivities = activities.filter(activity => {
    const categoryMatch = categoryFilter === 'all' || activity.category.toLowerCase() === categoryFilter;
    const statusMatch = statusFilter === 'all' || activity.status === statusFilter;
    
    return categoryMatch && statusMatch;
  });

  const getImpactColor = (type: string) => {
    switch (type) {
      case 'positive':
        return 'text-green-700 bg-green-50';
      case 'negative':
        return 'text-red-700 bg-red-50';
      case 'neutral':
        return 'text-gray-700 bg-gray-50';
      default:
        return 'text-gray-700 bg-gray-50';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-700 bg-green-100 border-green-200';
      case 'pending':
        return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'failed':
        return 'text-red-700 bg-red-100 border-red-200';
      default:
        return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Recent Activity</h3>
        <div className="flex items-center space-x-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="trade">Trade</option>
            <option value="dividend">Dividend</option>
            <option value="rebalance">Rebalance</option>
            <option value="fee">Fee</option>
          </select>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-2 font-semibold text-gray-700 text-sm">Date</th>
              <th className="text-left py-3 px-2 font-semibold text-gray-700 text-sm">Category</th>
              <th className="text-left py-3 px-2 font-semibold text-gray-700 text-sm">Description</th>
              <th className="text-left py-3 px-2 font-semibold text-gray-700 text-sm">Impact</th>
              <th className="text-left py-3 px-2 font-semibold text-gray-700 text-sm">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredActivities.map((activity) => (
              <tr key={activity.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                <td className="py-3 px-2 text-sm text-gray-600">
                  {new Date(activity.date).toISOString().slice(0, 10)}
                </td>
                <td className="py-3 px-2">
                  <span className="inline-block px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-medium">
                    {activity.category}
                  </span>
                </td>
                <td className="py-3 px-2 text-sm text-gray-900">{activity.description}</td>
                <td className="py-3 px-2">
                  <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${getImpactColor(activity.impact.type)}`}>
                    <div>{formatCurrency(activity.impact.amount)}</div>
                    <div>{activity.impact.percentage > 0 ? '+' : ''}{activity.impact.percentage}%</div>
                  </div>
                </td>
                <td className="py-3 px-2">
                  <span className={`inline-block px-2 py-1 border rounded-full text-xs font-medium ${getStatusColor(activity.status)}`}>
                    {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}