import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { MetricsGrid } from './components/MetricsGrid';
import { ChartSection } from './components/ChartSection';
import { CampaignTable } from './components/CampaignTable';
import { ReportState, ColumnMapping, RawRow, ProcessedData, DailyMetric, CampaignMetric, MetricKey, VisibilityConfig } from './types';
import { parseCSV, guessMapping } from './utils/csvHelper';
import { parseMoney } from './utils/formatters';

const App: React.FC = () => {
  const [selectedChartMetrics, setSelectedChartMetrics] = useState<MetricKey[]>([]);
  
  const [state, setState] = useState<ReportState>({
    clientName: 'Acme Corp',
    reportMonth: '2023 年 10 月',
    logoUrl: null,
    csvFile: null,
    rawRows: [],
    headers: [],
    
    // Initialize independent mappings
    gridMapping: {
      campaign: '', impressions: '', clicks: '', cost: '', date: '', results: '', revenue: '',
    },
    tableMapping: {
      campaign: '', impressions: '', clicks: '', cost: '', date: '', results: '', revenue: '',
    },

    // Top Grid defaults
    gridVisibleColumns: {
      impressions: true, clicks: true, cost: true, ctr: true, cpc: true, 
      results: true, cvr: true, cpa: true, revenue: false, roas: true,
    },
    // Table defaults
    tableVisibleColumns: {
      impressions: true, clicks: true, cost: true, ctr: true, cpc: true, 
      results: true, cvr: true, cpa: true, revenue: false, roas: true,
    },
    
    gridProcessed: null,
    tableProcessed: null,
    
    statusMsg: '',
    statusType: 'info'
  });

  const handleToggleChartMetric = (key: MetricKey) => {
    setSelectedChartMetrics(prev => {
      if (prev.includes(key)) return prev.filter(k => k !== key);
      if (prev.length >= 2) return prev;
      return [...prev, key];
    });
  };

  const handleGridVisibilityChange = (key: keyof VisibilityConfig) => {
    setState(prev => ({
      ...prev,
      gridVisibleColumns: { ...prev.gridVisibleColumns, [key]: !prev.gridVisibleColumns[key] }
    }));
  };

  const handleTableVisibilityChange = (key: keyof VisibilityConfig) => {
    setState(prev => ({
      ...prev,
      tableVisibleColumns: { ...prev.tableVisibleColumns, [key]: !prev.tableVisibleColumns[key] }
    }));
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setState(prev => ({ ...prev, csvFile: file, statusMsg: '讀取檔案中...', statusType: 'info' }));

    try {
      const { headers, rows } = await parseCSV(file);
      const initialMapping = guessMapping(headers);

      const smartConfig: VisibilityConfig = {
        impressions: !!initialMapping.impressions,
        clicks: !!initialMapping.clicks,
        cost: !!initialMapping.cost,
        ctr: !!initialMapping.impressions && !!initialMapping.clicks,
        cpc: !!initialMapping.cost && !!initialMapping.clicks,
        results: !!initialMapping.results,
        cvr: !!initialMapping.results && !!initialMapping.clicks,
        cpa: !!initialMapping.cost && !!initialMapping.results,
        revenue: !!initialMapping.revenue,
        roas: !!initialMapping.revenue && !!initialMapping.cost,
      };

      const processed = calculateStats(rows, initialMapping);

      setState(prev => ({
        ...prev,
        rawRows: rows,
        headers,
        // Set both mappings to the same initial guess
        gridMapping: { ...initialMapping },
        tableMapping: { ...initialMapping },
        
        gridVisibleColumns: smartConfig,
        tableVisibleColumns: smartConfig,
        
        // Calculate initial data for both
        gridProcessed: processed,
        tableProcessed: processed,

        statusMsg: `成功載入 ${rows.length} 筆資料。`,
        statusType: 'success'
      }));
      
    } catch (err) {
      console.error(err);
      setState(prev => ({
        ...prev,
        statusMsg: 'CSV 解析錯誤，請檢查檔案格式。',
        statusType: 'error'
      }));
    }
  };

  // Helper function to process data based on a specific mapping
  const calculateStats = (rows: RawRow[], mapping: ColumnMapping): ProcessedData => {
    let tImp = 0, tClick = 0, tCost = 0, tResults = 0, tRev = 0;
    
    const breakdown: Record<string, { i: number; c: number; cost: number; res: number; rev: number }> = {};
    const daily: Record<string, { i: number; c: number; cost: number; res: number; rev: number }> = {};

    rows.forEach(row => {
      const i = parseMoney(row[mapping.impressions]);
      const c = parseMoney(row[mapping.clicks]);
      const cost = parseMoney(row[mapping.cost]);
      const date = row[mapping.date] || "Unknown Date";
      const name = row[mapping.campaign] || "Unknown Campaign";
      const res = parseMoney(row[mapping.results]);
      const rev = parseMoney(row[mapping.revenue]);

      tImp += i;
      tClick += c;
      tCost += cost;
      tResults += res;
      tRev += rev;

      if (!breakdown[name]) breakdown[name] = { i: 0, c: 0, cost: 0, res: 0, rev: 0 };
      breakdown[name].i += i;
      breakdown[name].c += c;
      breakdown[name].cost += cost;
      breakdown[name].res += res;
      breakdown[name].rev += rev;

      if (!daily[date]) daily[date] = { i: 0, c: 0, cost: 0, res: 0, rev: 0 };
      daily[date].i += i;
      daily[date].c += c;
      daily[date].cost += cost;
      daily[date].res += res;
      daily[date].rev += rev;
    });

    const calcRoas = (revenue: number, cost: number) => cost > 0 ? revenue / cost : 0;
    const calcCpa = (cost: number, results: number) => results > 0 ? cost / results : 0;
    const calcCvr = (results: number, clicks: number) => clicks > 0 ? (results / clicks) * 100 : 0;
    const calcCtr = (clicks: number, imp: number) => imp > 0 ? (clicks / imp) * 100 : 0;
    const calcCpc = (cost: number, clicks: number) => clicks > 0 ? cost / clicks : 0;

    const campaignData: CampaignMetric[] = Object.keys(breakdown).map(name => {
      const d = breakdown[name];
      return {
        name,
        impressions: d.i,
        clicks: d.c,
        cost: d.cost,
        results: d.res,
        revenue: d.rev,
        roas: calcRoas(d.rev, d.cost),
        ctr: calcCtr(d.c, d.i),
        cpc: calcCpc(d.cost, d.c),
        cvr: calcCvr(d.res, d.c),
        cpa: calcCpa(d.cost, d.res)
      };
    }).sort((a, b) => b.cost - a.cost);

    const dailyData: DailyMetric[] = Object.keys(daily)
      .map(date => ({
        date,
        impressions: daily[date].i,
        clicks: daily[date].c,
        cost: daily[date].cost,
        results: daily[date].res,
        revenue: daily[date].rev,
        roas: calcRoas(daily[date].rev, daily[date].cost),
        ctr: calcCtr(daily[date].c, daily[date].i),
        cpc: calcCpc(daily[date].cost, daily[date].c),
        cvr: calcCvr(daily[date].res, daily[date].c),
        cpa: calcCpa(daily[date].cost, daily[date].res)
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return {
      totalImpressions: tImp,
      totalClicks: tClick,
      totalCost: tCost,
      totalResults: tResults,
      totalRevenue: tRev,
      avgRoas: calcRoas(tRev, tCost),
      ctr: calcCtr(tClick, tImp),
      avgCpc: calcCpc(tCost, tClick),
      cvr: calcCvr(tResults, tClick),
      cpa: calcCpa(tCost, tResults),
      dailyData,
      campaignData
    };
  };

  const handleGridMappingChange = (key: keyof ColumnMapping, col: string) => {
    setState(prev => ({
      ...prev,
      gridMapping: { ...prev.gridMapping, [key]: col }
    }));
  };

  const handleTableMappingChange = (key: keyof ColumnMapping, col: string) => {
    setState(prev => ({
      ...prev,
      tableMapping: { ...prev.tableMapping, [key]: col }
    }));
  };

  const handleProcessClick = () => {
    const gridStats = calculateStats(state.rawRows, state.gridMapping);
    const tableStats = calculateStats(state.rawRows, state.tableMapping);
    
    setState(prev => ({
      ...prev,
      gridProcessed: gridStats,
      tableProcessed: tableStats
    }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setState(prev => ({ ...prev, logoUrl: ev.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar 
        state={state}
        onClientChange={(val) => setState(prev => ({ ...prev, clientName: val }))}
        onMonthChange={(val) => setState(prev => ({ ...prev, reportMonth: val }))}
        onLogoUpload={handleLogoUpload}
        onCsvUpload={handleCsvUpload}
        // Pass separate handlers
        onGridMappingChange={handleGridMappingChange}
        onTableMappingChange={handleTableMappingChange}
        onGridVisibilityChange={handleGridVisibilityChange}
        onTableVisibilityChange={handleTableVisibilityChange}
        onProcess={handleProcessClick}
        onPrint={() => window.print()}
      />

      <div className="ml-[340px] flex-1 p-10 print:ml-0 print:p-0 print:w-full">
        <div className="bg-white shadow-lg mx-auto p-[20mm] min-h-[297mm] w-[210mm] relative print:shadow-none print:w-full print:mx-0 print:min-h-0">
          
          <div className="flex justify-between items-start mb-12 border-b-2 border-gray-900 pb-6">
            <div>
              <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">{state.clientName}</h1>
              <p className="text-gray-500 mt-2 font-medium">Performance Report: {state.reportMonth}</p>
            </div>
            {state.logoUrl && (
              <img src={state.logoUrl} alt="Client Logo" className="h-16 object-contain max-w-[200px]" />
            )}
          </div>

          <MetricsGrid 
            data={state.gridProcessed} 
            selectedMetrics={selectedChartMetrics}
            onToggleMetric={handleToggleChartMetric}
            gridConfig={state.gridVisibleColumns}
          />
          
          <ChartSection 
            data={state.gridProcessed} 
            selectedMetrics={selectedChartMetrics}
          />
          
          <CampaignTable 
            data={state.tableProcessed} 
            tableConfig={state.tableVisibleColumns}
            campaignHeaderName={state.tableMapping.campaign}
          />

          <div className="mt-12 pt-6 border-t border-gray-100 text-center text-[10px] text-gray-400">
            Generated automatically via Agency Ad Report V3 • Confidential
          </div>

        </div>
      </div>
    </div>
  );
};

export default App;
