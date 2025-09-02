'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useProfile } from '@/hooks/useProfile';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{
    color: string;
    name: string;
    value: number;
  }>;
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-semibold text-gray-900 mb-2">{`Year: ${label}`}</p>
        {payload.map((entry, index: number) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {`${entry.name}: ${formatCurrency(entry.value)}`}
          </p>
        ))}
        <div className="border-t border-gray-200 mt-2 pt-2">
          <p className="text-sm font-medium text-gray-900">
            Total: {formatCurrency(payload.reduce((sum: number, entry) => sum + entry.value, 0))}
          </p>
        </div>
      </div>
    );
  }
  return null;
};

export default function PortfolioProjection() {
  const { currentProfile } = useProfile();

  // Generate profile-specific projection data
  const getProjectionData = () => {
    const baseValue = parseFloat(currentProfile.money.replace(/[$,]/g, ''));
    
    // Different growth rates based on risk profile
    let annualGrowthRate;
    switch (currentProfile.risk) {
      case 'Conservative':
        annualGrowthRate = 0.06; // 6% annual growth
        break;
      case 'Balanced':
        annualGrowthRate = 0.08; // 8% annual growth
        break;
      case 'Aggressive':
        annualGrowthRate = 0.12; // 12% annual growth
        break;
      default:
        annualGrowthRate = 0.08;
    }

    const projectionData = [];
    for (let i = 0; i < 6; i++) {
      const year = (2023 + i).toString();
      const capitalBase = Math.round(baseValue * Math.pow(1 + annualGrowthRate, i));
      const yieldGrowth = Math.round(capitalBase * 0.08); // 8% yield
      const capitalAppreciation = Math.round(capitalBase * (annualGrowthRate * 0.6)); // 60% of growth from appreciation
      
      projectionData.push({
        year,
        capitalBase,
        yieldGrowth,
        capitalAppreciation,
      });
    }
    
    return projectionData;
  };

  const projectionData = getProjectionData();
  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 h-96">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-semibold text-gray-900">Portfolio Projection</h3>
        <div className="flex items-center space-x-4 text-sm">
          <div className="flex items-center">
            <div className="w-3 h-3 bg-blue-600 rounded mr-2"></div>
            <span className="text-gray-600">Capital Base</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
            <span className="text-gray-600">Yield Growth</span>
          </div>
          <div className="flex items-center">
            <div className="w-3 h-3 bg-purple-500 rounded mr-2"></div>
            <span className="text-gray-600">Capital Appreciation</span>
          </div>
        </div>
      </div>
      
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={projectionData}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="year" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#666' }}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#666' }}
              tickFormatter={(value) => `$${(value / 1000000).toFixed(1)}M`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="capitalBase" 
              stackId="a" 
              fill="#2563eb" 
              name="Capital Base"
              radius={[0, 0, 0, 0]}
            />
            <Bar 
              dataKey="yieldGrowth" 
              stackId="a" 
              fill="#10b981" 
              name="Yield Growth"
              radius={[0, 0, 0, 0]}
            />
            <Bar 
              dataKey="capitalAppreciation" 
              stackId="a" 
              fill="#8b5cf6" 
              name="Capital Appreciation"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}