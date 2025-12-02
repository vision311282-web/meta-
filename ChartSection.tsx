import React from 'react';
import {
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { ProcessedData, MetricKey } from '../types';
import { formatNumber, formatMoney, formatMoneyInt, formatPercent, formatDecimal } from '../utils/formatters';

interface ChartSectionProps {
  data: ProcessedData | null;
  selectedMetrics: MetricKey[];
}

const METRIC_LABELS: Record<MetricKey, string> = {
  impressions: '曝光',
  clicks: '點擊',
  cost: '花費',
  results: '成果',
  roas: 'ROAS',
  ctr: 'CTR',
  cpc: 'CPC',
  cvr: 'CVR',
  cpa: 'CPA',
  revenue: '收益'
};

export const ChartSection: React.FC<ChartSectionProps> = ({ data, selectedMetrics }) => {
  if (!data || data.dailyData.length === 0) {
    return (
      <div className="h-[400px] mb-8 border border-gray-200 rounded-lg flex items-center justify-center bg-gray-50 text-gray-400">
        上傳數據並選取上方指標以顯示圖表 (最多 2 個)
      </div>
    );
  }

  if (selectedMetrics.length === 0) {
    return (
      <div className="h-[400px] mb-8 border border-gray-200 rounded-lg flex items-center justify-center bg-gray-50 text-gray-400">
        請點擊上方數據卡片以顯示趨勢圖
      </div>
    );
  }

  // Calculate dynamic metrics for daily data
  const chartData = data.dailyData.map(d => ({
    ...d,
    ctr: d.impressions > 0 ? (d.clicks / d.impressions) * 100 : 0,
    cpc: d.clicks > 0 ? (d.cost / d.clicks) : 0,
    cvr: d.clicks > 0 ? (d.results / d.clicks) * 100 : 0,
    cpa: d.results > 0 ? (d.cost / d.results) : 0,
    roas: d.cost > 0 ? (d.revenue / d.cost) : 0,
  }));

  const getValueFormatter = (key: MetricKey) => {
    if (['ctr', 'cvr'].includes(key)) return formatPercent;
    if (['cpc', 'cpa'].includes(key)) return formatMoney;
    if (['cost', 'revenue'].includes(key)) return formatMoneyInt;
    if (key === 'roas') return formatDecimal;
    return formatNumber;
  };

  // Determine axis logic:
  // Index 0 -> Left -> Blue
  // Index 1 -> Right -> Orange
  const leftMetric = selectedMetrics[0];
  const rightMetric = selectedMetrics[1];

  return (
    <div className="mb-8 border border-gray-200 rounded-lg p-5 bg-white print:border-gray-300 print:break-inside-avoid">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">
          每日趨勢
        </h3>
        <div className="text-xs text-gray-400 print:hidden">
          (先選:左軸/藍色，後選:右軸/橘色)
        </div>
      </div>

      <div className="h-[350px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
            
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 10, fill: '#6b7280' }} 
              axisLine={{ stroke: '#e5e7eb' }}
              tickLine={false}
              minTickGap={30}
            />

            {/* Left Axis (Blue) */}
            <YAxis 
              yAxisId="left"
              tick={{ fontSize: 10, fill: '#2563eb' }} 
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => val >= 1000 ? (val / 1000).toFixed(1) + 'k' : String(val)}
            />

            {/* Right Axis (Orange) */}
            <YAxis 
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 10, fill: '#f59e0b' }} 
              axisLine={false}
              tickLine={false}
              tickFormatter={(val) => val >= 1000 ? (val / 1000).toFixed(1) + 'k' : String(val)}
            />

            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
              labelStyle={{ fontSize: '12px', fontWeight: 'bold', color: '#374151', marginBottom: '5px' }}
              formatter={(value: number, name: string) => {
                 const key = Object.keys(METRIC_LABELS).find(k => METRIC_LABELS[k as MetricKey] === name) as MetricKey;
                 if (key) {
                   return [getValueFormatter(key)(value), name];
                 }
                 return [value, name];
              }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />

            {/* Render Lines based on selection order */}
            {leftMetric && (
              <Line
                key={leftMetric}
                yAxisId="left"
                type="monotone"
                dataKey={leftMetric}
                name={METRIC_LABELS[leftMetric]}
                stroke="#2563eb" // Blue
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            )}

            {rightMetric && (
              <Line
                key={rightMetric}
                yAxisId="right"
                type="monotone"
                dataKey={rightMetric}
                name={METRIC_LABELS[rightMetric]}
                stroke="#f59e0b" // Orange/Amber
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4 }}
              />
            )}

          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
