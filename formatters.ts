export const parseMoney = (val: string | number | undefined): number => {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  // Remove currency symbols, commas, and whitespace
  const cleaned = val.toString().replace(/[$,\s]/g, '');
  return parseFloat(cleaned) || 0;
};

// For CPC, CPA (2 decimals)
export const formatMoney = (val: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD', // The symbol will be $, context implies TWD if user provided TWD
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val);
};

// For Cost, Revenue (Integer)
export const formatMoneyInt = (val: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(val);
};

export const formatNumber = (val: number): string => {
  return new Intl.NumberFormat('en-US').format(val);
};

export const formatPercent = (val: number): string => {
  return val.toFixed(2) + '%';
};

export const formatDecimal = (val: number): string => {
  return val.toFixed(2);
};
