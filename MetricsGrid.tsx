import React from 'react';
import { ProcessedData, MetricKey, VisibilityConfig } from '../types';
import { formatMoney, formatMoneyInt, formatNumber, formatPercent, formatDecimal } from '../utils/formatters';

interface MetricsGridProps {
  data: ProcessedData | null;
  selectedMetrics: MetricKey[];
  onToggleMetric: (key: MetricKey) => void;
  gridConfig: VisibilityConfig;
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ data, selectedMetrics, onToggleMetric, gridConfig }) => {
  if (!data) {
    // Skeleton loader matching the 5-col layout
    return (
      <div className="grid grid-cols-5 gap-3 mb-8">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="bg-gray-50 p-2 rounded-lg border border-gray-200 text-center h-24 flex flex-col justify-center opacity-50">
            <div className="text-[10px] text-gray-300 font-bold mb-1">Waiting</div>
          </div>
        ))}
      </div>
    );
  }

  // Exact order: Imp, Click, CTR, CPC, Results, CVR, CPA, Revenue, Cost, ROAS
  const allMetrics: { key: MetricKey; label: string; value: string; color?: string; subColor?: string }[] = [
    { key: 'impressions', label: '曝光', value: formatNumber(data.totalImpressions) },
    { key: 'clicks', label: '點擊', value: formatNumber(data.totalClicks) },
    { key: 'ctr', label: 'CTR', value: formatPercent(data.ctr), color: 'text-amber-600', subColor: 'text-amber-200' },
    { key: 'cpc', label: 'CPC', value: formatMoney(data.avgCpc), color: 'text-amber-600', subColor: 'text-amber-200' },
    { key: 'results', label: '成果', value: formatNumber(data.totalResults) },
    { key: 'cvr', label: 'CVR', value: formatPercent(data.cvr), color: 'text-emerald-600', subColor: 'text-emerald-200' },
    { key: 'cpa', label: 'CPA', value: formatMoney(data.cpa), color: 'text-emerald-600', subColor: 'text-emerald-200' },
    { key: 'revenue', label: '收益', value: formatMoneyInt(Math.round(data.totalRevenue)), color: 'text-blue-600', subColor: 'text-blue-200' },
    { key: 'cost', label: '花費', value: formatMoneyInt(Math.round(data.totalCost)) },
    { key: 'roas', label: 'ROAS', value: formatDecimal(data.avgRoas), color: 'text-purple-600', subColor: 'text-purple-200' },
  ];

  // Only show metrics enabled in Grid Configuration
  const visibleMetrics = allMetrics.filter(m => gridConfig[m.key]);

  return (
    <div className="grid grid-cols-5 gap-3 mb-8">
      {visibleMetrics.map((m) => {
        const selectionIndex = selectedMetrics.indexOf(m.key);
        const isSelected = selectionIndex !== -1;
        
        // Visual indicator logic
        let borderClass = 'border-gray-200';
        let bgClass = 'bg-white hover:bg-gray-50';
        let indicator = null;

        if (isSelected) {
          borderClass = 'border-blue-500 ring-1 ring-blue-500';
          bgClass = 'bg-blue-50';
          
          // Logic Change:
          // 1st click (Index 0) -> Left Axis -> Blue
          // 2nd click (Index 1) -> Right Axis -> Orange
          const isFirst = selectionIndex === 0;
          const badgeColor = isFirst ? 'bg-blue-600' : 'bg-amber-500';
          const badgeText = isFirst ? 'L' : 'R';
          
          indicator = (
             <div className={`absolute top-1 right-1 w-4 h-4 ${badgeColor} text-white text-[9px] flex items-center justify-center rounded-full font-bold shadow-sm`}>
               {badgeText}
             </div>
          );
        }

        return (
          <div 
            key={m.key}
            onClick={() => onToggleMetric(m.key)}
            className={`
              relative p-2 rounded-lg border cursor-pointer transition-all duration-200
              flex flex-col items-center justify-center h-24
              ${borderClass} ${bgClass}
            `}
          >
            {indicator}
            <div className={`text-[10px] uppercase font-bold mb-1 text-center ${isSelected ? 'text-blue-700' : 'text-gray-500'}`}>
              {m.label}
            </div>
            <div className={`text-sm font-extrabold ${m.color || 'text-gray-900'} truncate w-full text-center`}>
              {m.value}
            </div>
          </div>
        );
      })}
    </div>
  );
};
