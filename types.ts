export interface RawRow {
  [key: string]: string;
}

export interface ColumnMapping {
  campaign: string;
  impressions: string;
  clicks: string;
  cost: string;
  date: string;
  results: string; // "成果"
  revenue: string; // "收益"
}

export interface DailyMetric {
  date: string;
  impressions: number;
  clicks: number;
  cost: number;
  results: number;
  revenue: number;
  roas: number;
  // Calculated for chart consistency
  ctr: number;
  cpc: number;
  cvr: number;
  cpa: number;
}

export interface CampaignMetric {
  name: string;
  impressions: number;
  clicks: number;
  cost: number;
  results: number;
  revenue: number;
  roas: number;
  ctr: number;
  cpc: number;
  cvr: number;
  cpa: number;
}

export interface ProcessedData {
  totalImpressions: number;
  totalClicks: number;
  totalCost: number;
  totalResults: number;
  totalRevenue: number;
  avgRoas: number;
  ctr: number;
  avgCpc: number;
  cvr: number;
  cpa: number;
  dailyData: DailyMetric[];
  campaignData: CampaignMetric[];
}

export interface VisibilityConfig {
  impressions: boolean;
  clicks: boolean;
  ctr: boolean;
  cpc: boolean;
  results: boolean;
  cvr: boolean;
  cpa: boolean;
  revenue: boolean;
  cost: boolean;
  roas: boolean;
}

export interface ReportState {
  clientName: string;
  reportMonth: string;
  logoUrl: string | null;
  csvFile: File | null;
  rawRows: RawRow[];
  headers: string[];
  
  // Independent Mappings
  gridMapping: ColumnMapping;
  tableMapping: ColumnMapping;
  
  // Configuration
  gridVisibleColumns: VisibilityConfig; // Top Grid
  tableVisibleColumns: VisibilityConfig; // Bottom Table
  
  // Independent Processed Data
  gridProcessed: ProcessedData | null;
  tableProcessed: ProcessedData | null;
  
  statusMsg: string;
  statusType: 'info' | 'error' | 'success';
}

export type MetricKey = 
  | 'impressions' 
  | 'clicks' 
  | 'ctr' 
  | 'cpc' 
  | 'results' 
  | 'cvr' 
  | 'cpa' 
  | 'revenue'
  | 'cost'
  | 'roas';
