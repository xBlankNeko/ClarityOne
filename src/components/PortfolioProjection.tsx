'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const projectionData = [
  {
    year: '2023',
    capitalBase: 8500000,
    yieldGrowth: 850000,
    capitalAppreciation: 650000,
  },
  {
    year: '2024',
    capitalBase: 9200000,
    yieldGrowth: 920000,
    capitalAppreciation: 780000,
  },
  {
    year: '2025',
    capitalBase: 9800000,
    yieldGrowth: 980000,
    capitalAppreciation: 920000,
  },
  {
    year: '2026',
    capitalBase: 10500000,
    yieldGrowth: 1050000,
    capitalAppreciation: 1100000,
  },
  {
    year: '2027',
    capitalBase: 11200000,
    yieldGrowth: 1120000,
    capitalAppreciation: 1300000,
  },
  {
    year: '2028',
    capitalBase: 11900000,
    yieldGrowth: 1190000,
    capitalAppreciation: 1550000,
  },
];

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