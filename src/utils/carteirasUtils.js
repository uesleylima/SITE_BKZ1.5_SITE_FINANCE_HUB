export const formatRetorno = (value) => {
  if (value === undefined || value === null) return '-';
  const sign = value >= 0 ? '+' : '';
  return `${sign}${Number(value).toFixed(1)}%`;
};

export const formatVolatilidade = (value) => {
  if (!value) return '-';
  // Capitalize first letter
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
};

export const formatDividendYield = (value) => {
  if (value === undefined || value === null) return '-';
  return `${Number(value).toFixed(1)}%`;
};

export const getVolatilidadeColor = (value) => {
  const normalized = value?.toLowerCase();
  if (normalized === 'baixa') return 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800';
  if (normalized === 'média' || normalized === 'media') return 'text-amber-500 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800';
  if (normalized === 'alta') return 'text-red-500 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
  return 'text-slate-500 bg-slate-100';
};

export const getRetornoColor = (value) => {
  if (value > 0) return 'text-emerald-600 dark:text-emerald-400';
  if (value < 0) return 'text-red-600 dark:text-red-400';
  return 'text-slate-600 dark:text-slate-400';
};

export const getProvedoraColor = (provedora) => {
  const normalized = provedora?.toLowerCase();
  if (normalized === 'safra') return 'bg-[#1e2a4a] text-[#bf9b30] border-[#bf9b30]'; // Safra colors (Blue/Gold)
  if (normalized === 'btg') return 'bg-[#002d66] text-white border-blue-800'; // BTG colors
  return 'bg-slate-800 text-white';
};

export const getProvedoraBadge = (provedora) => {
  const normalized = provedora?.toLowerCase();
  if (normalized === 'safra') return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100';
  if (normalized === 'btg') return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100';
  return 'bg-slate-100 text-slate-800';
};