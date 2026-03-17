/**
 * Format number as Indian Rupees (₹)
 */
export function formatINR(amount) {
  if (amount === null || amount === undefined) return '₹0';
  const num = Number(amount);
  if (isNaN(num)) return '₹0';

  const isNegative = num < 0;
  const absNum = Math.abs(num);

  if (absNum >= 10000000) {
    return `${isNegative ? '-' : ''}₹${(absNum / 10000000).toFixed(2)}Cr`;
  }
  if (absNum >= 100000) {
    return `${isNegative ? '-' : ''}₹${(absNum / 100000).toFixed(2)}L`;
  }
  if (absNum >= 1000) {
    return `${isNegative ? '-' : ''}₹${(absNum / 1000).toFixed(1)}K`;
  }

  return `${isNegative ? '-' : ''}₹${absNum.toLocaleString('en-IN')}`;
}

/**
 * Format number with full Indian number system (e.g., 12,34,567)
 */
export function formatINRFull(amount) {
  if (amount === null || amount === undefined) return '₹0';
  const num = Number(amount);
  if (isNaN(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

/**
 * Format percentage
 */
export function formatPercent(value, decimals = 1) {
  if (value === null || value === undefined) return '0%';
  return `${Number(value).toFixed(decimals)}%`;
}

/**
 * Format date to DD MMM YYYY
 */
export function formatDate(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format date to MMM YYYY
 */
export function formatMonthYear(date) {
  if (!date) return '';
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Get relative time string
 */
export function timeAgo(date) {
  const now = new Date();
  const d = new Date(date);
  const seconds = Math.floor((now - d) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
  return formatDate(date);
}

/**
 * Get gain/loss color class
 */
export function getGainLossColor(value) {
  if (value > 0) return 'text-emerald-500';
  if (value < 0) return 'text-red-500';
  return 'text-gray-500';
}

/**
 * Calculate percentage change
 */
export function percentChange(current, previous) {
  if (!previous || previous === 0) return 0;
  return ((current - previous) / Math.abs(previous)) * 100;
}
