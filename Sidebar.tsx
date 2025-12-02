import React from 'react';
import { ReportState, ColumnMapping, VisibilityConfig } from '../types';
import { Upload, Printer, AlertCircle, CheckCircle, FileText, Settings, Table as TableIcon, LayoutGrid, Info } from 'lucide-react';

interface SidebarProps {
  state: ReportState;
  onClientChange: (val: string) => void;
  onMonthChange: (val: string) => void;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCsvUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  
  // Independent handlers
  onGridMappingChange: (key: keyof ColumnMapping, col: string) => void;
  onTableMappingChange: (key: keyof ColumnMapping, col: string) => void;
  
  onGridVisibilityChange: (key: keyof VisibilityConfig) => void;
  onTableVisibilityChange: (key: keyof VisibilityConfig) => void;
  
  onProcess: () => void;
  onPrint: () => void;
}

const MAPPING_LABELS: Record<keyof ColumnMapping, string> = {
  campaign: '素材/天 (Name/Date)',
  impressions: '曝光 (Imp)',
  clicks: '點擊 (Click)',
  cost: '花費 (Cost)',
  date: '日期 (Date)',
  results: '成果 (Result)',
  revenue: '收益 (Rev)'
};

// Define specific keys for Grid Mapping (5 items)
const GRID_MAPPING_KEYS: (keyof ColumnMapping)[] = [
  'impressions', 'clicks', 'results', 'revenue', 'cost'
];

// Define specific keys for Table Mapping (6 items)
const TABLE_MAPPING_KEYS: (keyof ColumnMapping)[] = [
  'campaign', 'impressions', 'clicks', 'results', 'revenue', 'cost'
];

const VISIBILITY_KEYS: (keyof VisibilityConfig)[] = [
  'impressions', 'clicks', 'ctr', 'cpc', 
  'results', 'cvr', 'cpa', 
  'revenue', 'cost', 'roas'
];

const METRIC_LABELS: Record<keyof VisibilityConfig, string> = {
  impressions: '曝光',
  clicks: '點擊',
  ctr: 'CTR',
  cpc: 'CPC',
  results: '成果',
  cvr: 'CVR',
  cpa: 'CPA',
  revenue: '收益',
  cost: '花費',
  roas: 'ROAS',
};

export const Sidebar: React.FC<SidebarProps> = ({
  state,
  onClientChange,
  onMonthChange,
  onLogoUpload,
  onCsvUpload,
  onGridMappingChange,
  onTableMappingChange,
  onGridVisibilityChange,
  onTableVisibilityChange,
  onProcess,
  onPrint
}) => {
  return (
    <div className="w-[340px] bg-white h-screen fixed left-0 top-0 overflow-y-auto border-r border-gray-200 z-50 flex flex-col shadow-xl print:hidden">
      <div className="p-6 pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">V3</div>
          <h1 className="text-lg font-bold text-gray-800">Agency Report</h1>
        </div>
        <p className="text-xs text-gray-500">Professional Ad Reporting Tool</p>
      </div>

      <div className="p-6 space-y-6 flex-1">
        {/* Basic Info */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">1. 客戶資料</label>
            <input
              type="text"
              placeholder="客戶名稱"
              value={state.clientName}
              onChange={(e) => onClientChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm mb-2 focus:border-blue-500 outline-none"
            />
            <input
              type="text"
              placeholder="報告月份/區間"
              value={state.reportMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:border-blue-500 outline-none"
            />
          </div>
          <div>
            <div className="relative group">
              <input
                type="file"
                accept="image/*"
                onChange={onLogoUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-full px-3 py-2 border border-dashed border-gray-300 rounded-md text-sm text-gray-500 flex items-center gap-2 group-hover:bg-gray-50 group-hover:border-blue-400 transition-all">
                <Upload size={14} />
                <span className="truncate">{state.logoUrl ? 'Logo 已上傳' : '上傳 Logo (選填)'}</span>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Data Upload */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase mb-2">2. 數據來源 (CSV)</label>
          <div className="relative group mb-3">
             <input
              type="file"
              accept=".csv"
              onChange={onCsvUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            />
            <div className="w-full bg-blue-50 px-3 py-3 border border-blue-100 rounded-md text-sm text-blue-700 font-medium flex items-center gap-2 group-hover:bg-blue-100 transition-all">
              <FileText size={16} />
              <span>{state.csvFile ? state.csvFile.name : '上傳 CSV 檔案'}</span>
            </div>
          </div>

          {state.statusMsg && (
            <div className={`p-3 rounded-md text-xs flex items-start gap-2 ${
              state.statusType === 'error' ? 'bg-red-50 text-red-700' :
              state.statusType === 'success' ? 'bg-green-50 text-green-700' :
              'bg-blue-50 text-blue-700'
            }`}>
              {state.statusType === 'error' ? <AlertCircle size={14} className="mt-0.5" /> : 
               state.statusType === 'success' ? <CheckCircle size={14} className="mt-0.5" /> : null}
              <span>{state.statusMsg}</span>
            </div>
          )}
        </div>

        {/* Configuration Sections */}
        {state.headers.length > 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            
            {/* --- SECTION A: TOP GRID --- */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <h3 className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-2 border-b border-slate-200 pb-2">
                <LayoutGrid size={14} className="text-blue-600"/>
                <span>3. 上方總覽卡片設定</span>
              </h3>
              
              {/* Grid Source Mapping */}
              <div className="mb-4">
                <div className="text-[10px] font-bold text-slate-500 uppercase mb-2">A. 資料來源對應 (Grid Mapping)</div>
                <div className="space-y-2">
                  {GRID_MAPPING_KEYS.map((key) => (
                    <div key={`grid-map-${key}`}>
                      <label className="flex justify-between text-[10px] text-gray-600 mb-1">
                        <span>{MAPPING_LABELS[key]}</span>
                      </label>
                      <select
                        value={state.gridMapping[key]}
                        onChange={(e) => onGridMappingChange(key, e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white focus:border-blue-500 outline-none"
                      >
                        <option value="">(無)</option>
                        {state.headers.map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grid Visibility */}
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase mb-2">B. 顯示指標</div>
                <div className="grid grid-cols-2 gap-1">
                  {VISIBILITY_KEYS.map((key) => (
                    <label key={`grid-vis-${key}`} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded">
                      <input 
                        type="checkbox" 
                        checked={state.gridVisibleColumns[key]} 
                        onChange={() => onGridVisibilityChange(key)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-3 h-3"
                      />
                      <span className="text-xs text-gray-700">{METRIC_LABELS[key]}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* --- SECTION B: BOTTOM TABLE --- */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <h3 className="text-sm font-bold text-gray-800 mb-2 flex items-center gap-2 border-b border-slate-200 pb-2">
                <TableIcon size={14} className="text-emerald-600" />
                <span>4. 下方表格設定</span>
              </h3>
              
              {/* Table Source Mapping */}
              <div className="mb-4">
                <div className="text-[10px] font-bold text-slate-500 uppercase mb-2">A. 資料來源對應 (Table Mapping)</div>
                <div className="space-y-2">
                  {TABLE_MAPPING_KEYS.map((key) => (
                    <div key={`table-map-${key}`}>
                      <label className="flex justify-between text-[10px] text-gray-600 mb-1">
                         <span>{MAPPING_LABELS[key]}</span>
                      </label>
                      <select
                        value={state.tableMapping[key]}
                        onChange={(e) => onTableMappingChange(key, e.target.value)}
                        className="w-full px-2 py-1 border border-gray-300 rounded text-xs bg-white focus:border-blue-500 outline-none"
                      >
                        <option value="">(無)</option>
                        {state.headers.map((h) => (
                          <option key={h} value={h}>{h}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

               {/* Table Visibility */}
               <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase mb-2">B. 顯示欄位</div>
                <div className="grid grid-cols-2 gap-1">
                  {VISIBILITY_KEYS.map((key) => (
                    <label key={`table-vis-${key}`} className="flex items-center gap-2 cursor-pointer hover:bg-white p-1 rounded">
                      <input 
                        type="checkbox" 
                        checked={state.tableVisibleColumns[key]} 
                        onChange={() => onTableVisibilityChange(key)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 w-3 h-3"
                      />
                      <span className="text-xs text-gray-700">{METRIC_LABELS[key]}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={onProcess}
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 text-sm"
            >
              更新報表數據
            </button>
          </div>
        )}
      </div>

      <div className="p-6 border-t border-gray-100 bg-gray-50">
        <button
          onClick={onPrint}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-lg shadow-sm transition-all flex items-center justify-center gap-2"
        >
          <Printer size={18} />
          <span>儲存 PDF / 列印</span>
        </button>
      </div>
    </div>
  );
};
