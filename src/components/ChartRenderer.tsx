'use client';

import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// Chart data interfaces
export interface ChartData {
  type: 'bar' | 'pie' | 'line';
  title: string;
  data: Array<{
    name: string;
    value: number;
    [key: string]: string | number;
  }>;
  xAxisKey?: string;
  yAxisKey?: string;
  colors?: string[];
}

export interface AIResponseWithCharts {
  summary: string;
  charts?: ChartData[];
}

// Default color palette for charts
const DEFAULT_COLORS = [
  '#2563eb', // blue
  '#10b981', // green  
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // purple
  '#06b6d4', // cyan
  '#84cc16', // lime
  '#f97316', // orange
];

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatPercentage = (value: number) => {
  return `${value}%`;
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
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-semibold text-gray-900 mb-2">{label}</p>
        {payload.map((entry, index: number) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {`${entry.name}: ${
              entry.value > 1000 ? formatCurrency(entry.value) : 
              entry.value < 1 ? formatPercentage(entry.value * 100) :
              entry.value.toLocaleString()
            }`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

interface ChartRendererProps {
  chartData: ChartData;
}

export default function ChartRenderer({ chartData }: ChartRendererProps) {
  const { type, title, data, colors = DEFAULT_COLORS } = chartData;

  const renderChart = () => {
    switch (type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#666' }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#666' }}
                tickFormatter={(value) => 
                  value > 1000 ? `$${(value / 1000).toFixed(0)}K` : value.toString()
                }
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="value" 
                fill={colors[0]}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        const totalValue = data.reduce((sum, entry) => sum + entry.value, 0);
        
        return (
          <div>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={120}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            
            {/* Legend - responsive grid layout similar to PortfolioAllocation */}
            <div className="mt-4 lg:mt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-4">
                {data.map((entry, index) => {
                  const percentage = ((entry.value / totalValue) * 100).toFixed(1);
                  const shouldShowCurrency = entry.value > 1;
                  
                  return (
                    <div key={entry.name} className="flex items-center">
                      <div 
                        className="w-3 h-3 rounded-full mr-2 flex-shrink-0"
                        style={{ backgroundColor: colors[index % colors.length] }}
                      ></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-gray-900 truncate">{entry.name}</span>
                          <span className="text-sm text-gray-600 ml-2">
                            {percentage}%{shouldShowCurrency ? ` (${formatCurrency(entry.value)})` : ''}
                          </span>
                        </div>
                        {shouldShowCurrency && (
                          <div className="text-xs text-gray-500">
                            {formatCurrency(entry.value)}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#666' }}
              />
              <YAxis 
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#666' }}
                tickFormatter={(value) => 
                  value > 1000 ? `$${(value / 1000).toFixed(0)}K` : value.toString()
                }
              />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={colors[0]}
                strokeWidth={3}
                dot={{ fill: colors[0], strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        );

      default:
        return <div className="text-red-500">Unsupported chart type: {type}</div>;
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 mt-3">
      <h4 className="text-sm font-semibold text-gray-900 mb-3">{title}</h4>
      {renderChart()}
    </div>
  );
}

// Utility function to parse AI response and extract chart data
export function parseAIResponseForCharts(content: string): AIResponseWithCharts {
  try {
    // Try to parse as JSON first
    const jsonData = JSON.parse(content);
    if (jsonData.summary && jsonData.charts) {
      return jsonData;
    }
  } catch {
    // If not JSON, look for JSON embedded in text
    const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      try {
        const jsonData = JSON.parse(jsonMatch[1]);
        if (jsonData.summary && jsonData.charts) {
          return jsonData;
        }
      } catch {
        // Ignore parsing errors
      }
    }
  }
  
  // Return as plain text if no charts found
  return { summary: content };
}