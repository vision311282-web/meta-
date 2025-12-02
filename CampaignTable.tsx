import React, { useState, useMemo } from 'react';
import { ProcessedData, VisibilityConfig, CampaignMetric } from '../types';
import { formatMoney, formatMoneyInt, formatNumber, formatPercent, formatDecimal } from '../utils/formatters';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';

interface CampaignTableProps {
  data: ProcessedData | null;
  tableConfig: VisibilityConfig;
  campaignHeaderName: string;
}

type SortDirection = 'asc' | 'desc' | null;

export const CampaignTable: React.FC<CampaignTableProps> = ({ data, tableConfig, campaignHeaderName }) => {
  const [sortKey, setSortKey] = useState<keyof CampaignMetric | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);

  const handleSort = (key: keyof CampaignMetric) => {
    if (sortKey === key) {
      // Cycle: desc -> asc -> null
      if (sortDir === 'desc') setSortDir('asc');
      else if (sortDir === 'asc') {
        setSortDir(null);
        setSortKey(null);
      } else {
        setSortDir('desc');
      }
    } else {
      setSortKey(key);
      setSortDir('desc'); // Default to Big -> Small
    }
  };

  const sortedData = useMemo(() => {
    if (!data?.campaignData) return [];
    if (!sortKey || !sortDir) return data.campaignData;

    return [...data.campaignData].sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];

      if (typeof valA === 'string' && typeof valB === 'string') {
        return sortDir === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      }

      // Numbers
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortKey, sortDir]);

  const renderSortIcon = (key: keyof CampaignMetric) => {
    if (sortKey !== key || sortDir === null) {
      return <ArrowUpDown size={12} className="opacity-30 ml-1 inline-block" />;
    }
    return sortDir === 'asc' 
      ? <ArrowUp size={12} className="text-blue-300 ml-1 inline-block" /> 
      : <ArrowDown size={12} className="text-blue-300 ml-1 inline-block" />;
  };

  const SortableHeader = ({ label, metricKey, align = 'right' }: { label: string, metricKey: keyof CampaignMetric, align?: 'left'|'right' }) => (
    <th 
      scope="col" 
      onClick={() => handleSort(metricKey)}
      className={`px-3 py-3 text-${align} text-xs font-semibold tracking-wider cursor-pointer hover:bg-gray-700 select-none group transition-colors`}
    >
      <div className={`flex items-center ${align === 'right' ? 'justify-end' : 'justify-start'}`}>
        {label}
        {renderSortIcon(metricKey)}
      </div>
    </th>
  );

  return (
    <div>
      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-4">詳細數據 ({campaignHeaderName || '素材'})</h3>
      <div className="overflow-x-auto border border-gray-200 rounded-lg print:border-gray-300">
        <table className="min-w-full divide-y divide-gray-200 whitespace-nowrap">
          <thead className="bg-gray-800 text-white print:bg-gray-800 print:text-white">
            <tr>
               <th 
                scope="col" 
                onClick={() => handleSort('name')}
                className="px-3 py-3 text-left text-xs font-semibold tracking-wider sticky left-0 bg-gray-800 z-10 cursor-pointer hover:bg-gray-700 select-none"
              >
                <div className="flex items-center gap-1">
                  {campaignHeaderName || '素材名稱'}
                  {renderSortIcon('name')}
                </div>
              </th>
              
              {tableConfig.impressions && <SortableHeader label="曝光" metricKey="impressions" />}
              {tableConfig.clicks && <SortableHeader label="點擊" metricKey="clicks" />}
              {tableConfig.ctr && <SortableHeader label="CTR" metricKey="ctr" />}
              {tableConfig.cpc && <SortableHeader label="CPC" metricKey="cpc" />}
              {tableConfig.results && <SortableHeader label="成果" metricKey="results" />}
              {tableConfig.cvr && <SortableHeader label="CVR" metricKey="cvr" />}
              {tableConfig.cpa && <SortableHeader label="CPA" metricKey="cpa" />}
              {tableConfig.revenue && <SortableHeader label="收益" metricKey="revenue" />}
              {tableConfig.cost && <SortableHeader label="花費" metricKey="cost" />}
              {tableConfig.roas && <SortableHeader label="ROAS" metricKey="roas" />}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200 text-xs">
            {!data ? (
              <tr>
                <td colSpan={11} className="px-6 py-10 text-center text-gray-400 italic">
                  請上傳 CSV 並設定下方表格顯示欄位
                </td>
              </tr>
            ) : (
              <>
                {sortedData.map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-gray-50 print:bg-gray-100'}>
                    <td className="px-3 py-3 font-medium text-gray-900 sticky left-0 bg-inherit shadow-sm md:shadow-none max-w-[150px] truncate" title={row.name}>
                      {row.name}
                    </td>
                    
                    {tableConfig.impressions && <td className="px-3 py-3 text-right text-gray-600">{formatNumber(row.impressions)}</td>}
                    {tableConfig.clicks && <td className="px-3 py-3 text-right text-gray-600">{formatNumber(row.clicks)}</td>}
                    {tableConfig.ctr && <td className="px-3 py-3 text-right text-amber-600">{formatPercent(row.ctr)}</td>}
                    {tableConfig.cpc && <td className="px-3 py-3 text-right text-gray-600">{formatMoney(row.cpc)}</td>}
                    {tableConfig.results && <td className="px-3 py-3 text-right text-gray-600">{formatNumber(row.results)}</td>}
                    {tableConfig.cvr && <td className="px-3 py-3 text-right text-emerald-600">{formatPercent(row.cvr)}</td>}
                    {tableConfig.cpa && <td className="px-3 py-3 text-right text-gray-600">{formatMoney(row.cpa)}</td>}
                    {tableConfig.revenue && <td className="px-3 py-3 text-right text-gray-600">{formatMoneyInt(Math.round(row.revenue))}</td>}
                    {tableConfig.cost && <td className="px-3 py-3 text-right text-gray-900 font-bold">{formatMoneyInt(Math.round(row.cost))}</td>}
                    {tableConfig.roas && <td className="px-3 py-3 text-right text-blue-600 font-bold">{formatDecimal(row.roas)}</td>}
                  </tr>
                ))}
              </>
            )}
          </tbody>
          {data && (
            <tfoot className="bg-gray-900 text-white font-bold text-xs border-t-2 border-gray-300 print:bg-gray-900 print:text-white">
               <tr>
                  <td className="px-3 py-3 sticky left-0 bg-gray-900 shadow-sm md:shadow-none">總計</td>
                  
                  {tableConfig.impressions && <td className="px-3 py-3 text-right">{formatNumber(data.totalImpressions)}</td>}
                  {tableConfig.clicks && <td className="px-3 py-3 text-right">{formatNumber(data.totalClicks)}</td>}
                  {tableConfig.ctr && <td className="px-3 py-3 text-right text-amber-300">{formatPercent(data.ctr)}</td>}
                  {tableConfig.cpc && <td className="px-3 py-3 text-right">{formatMoney(data.avgCpc)}</td>}
                  {tableConfig.results && <td className="px-3 py-3 text-right">{formatNumber(data.totalResults)}</td>}
                  {tableConfig.cvr && <td className="px-3 py-3 text-right text-emerald-300">{formatPercent(data.cvr)}</td>}
                  {tableConfig.cpa && <td className="px-3 py-3 text-right">{formatMoney(data.cpa)}</td>}
                  {tableConfig.revenue && <td className="px-3 py-3 text-right">{formatMoneyInt(Math.round(data.totalRevenue))}</td>}
                  {tableConfig.cost && <td className="px-3 py-3 text-right">{formatMoneyInt(Math.round(data.totalCost))}</td>}
                  {tableConfig.roas && <td className="px-3 py-3 text-right text-blue-300">{formatDecimal(data.avgRoas)}</td>}
               </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};
