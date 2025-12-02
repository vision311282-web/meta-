import Papa from 'papaparse';
import { ColumnMapping, RawRow } from '../types';

export const parseCSV = (file: File): Promise<{ headers: string[]; rows: RawRow[] }> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data as string[][];
        
        // Find header row: Look for common keywords
        let headerIndex = -1;
        for (let i = 0; i < Math.min(data.length, 20); i++) {
          const rowStr = data[i].join(' ').toLowerCase();
          if (
            (rowStr.includes('impression') || rowStr.includes('曝光')) &&
            (rowStr.includes('click') || rowStr.includes('點擊') || rowStr.includes('cost') || rowStr.includes('花費'))
          ) {
            headerIndex = i;
            break;
          }
        }

        if (headerIndex === -1) {
          reject(new Error("無法找到標題列 (需包含 '曝光' 或 'Impressions')"));
          return;
        }

        const headers = data[headerIndex];
        const rawRows: RawRow[] = [];

        for (let i = headerIndex + 1; i < data.length; i++) {
          const row = data[i];
          if (row.length !== headers.length) continue;
          
          const obj: RawRow = {};
          headers.forEach((h, idx) => {
            obj[h] = row[idx];
          });
          rawRows.push(obj);
        }

        resolve({ headers, rows: rawRows });
      },
      error: (err: Error) => {
        reject(err);
      }
    });
  });
};

export const guessMapping = (headers: string[]): ColumnMapping => {
  const lowerH = headers.map(h => h.toLowerCase().trim());
  
  const findMatch = (keywords: string[], exclude: string[] = []): string => {
    const idx = lowerH.findIndex(h => {
      const matchesKeyword = keywords.some(k => h.includes(k));
      const notExcluded = !exclude.some(e => h.includes(e));
      return matchesKeyword && notExcluded;
    });
    return idx >= 0 ? headers[idx] : '';
  };

  return {
    campaign: findMatch(['campaign', 'ad name', 'name', '素材', '廣告名稱', 'ad set']),
    impressions: findMatch(['impression', 'views', '曝光']),
    clicks: findMatch(['click', '點擊', '連結點擊'], ['ctr', 'cost', 'rate', '率']),
    cost: findMatch(['spend', 'cost', 'amount', '花費']),
    date: findMatch(['date', 'day', 'start', 'time', '天數']),
    // Map to 'results'
    results: findMatch(['result', '成果', 'purchase', '購買', 'order'], ['value', 'amount', '值', 'roas', 'cpa', 'cvr']),
    // Revenue needed for ROAS
    revenue: findMatch(['revenue', 'value', 'amount', 'conversion value', '轉換值', '收益'], ['cost', 'spend', 'roas']),
  };
};
