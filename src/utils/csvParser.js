import Papa from 'papaparse';

/**
 * Parse CSV file and return data
 */
export function parseCSV(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => resolve(results),
      error: (error) => reject(error),
    });
  });
}

/**
 * Detect CSV format (Zerodha, Groww, or Generic)
 */
export function detectCSVFormat(headers) {
  const headerSet = new Set(headers.map((h) => h.toLowerCase().trim()));

  if (headerSet.has('tradingsymbol') && headerSet.has('isin')) return 'zerodha';
  if (headerSet.has('symbol') && headerSet.has('scheme name')) return 'groww';
  return 'generic';
}

/**
 * Map Zerodha CSV to asset format
 */
export function mapZerodhaToAssets(data) {
  return data.map((row) => ({
    name: row['tradingsymbol'] || row['Trading Symbol'] || '',
    category: 'Equity',
    quantity: Number(row['quantity'] || row['Quantity'] || 0),
    purchase_price: Number(row['average_price'] || row['Average Price'] || 0),
    current_value: Number(row['last_price'] || row['Last Price'] || 0) *
      Number(row['quantity'] || row['Quantity'] || 0),
    currency: 'INR',
    notes: `ISIN: ${row['isin'] || row['ISIN'] || ''}`,
  }));
}

/**
 * Map Groww CSV to asset format
 */
export function mapGrowwToAssets(data) {
  return data.map((row) => ({
    name: row['Scheme Name'] || row['scheme name'] || row['Symbol'] || '',
    category: row['Symbol'] ? 'Equity' : 'Mutual Funds',
    quantity: Number(row['Units'] || row['Quantity'] || 0),
    purchase_price: Number(row['Avg. Cost'] || row['Average Price'] || 0),
    current_value: Number(row['Current Value'] || row['Market Value'] || 0),
    currency: 'INR',
    notes: '',
  }));
}

/**
 * Auto-categorize asset by name
 */
export function autoCategorize(name) {
  const n = name.toLowerCase();
  if (n.includes('mutual fund') || n.includes('sip') || n.includes('scheme')) return 'Mutual Funds';
  if (n.includes('fd') || n.includes('fixed deposit')) return 'Fixed Deposits';
  if (n.includes('ppf')) return 'PPF';
  if (n.includes('nps')) return 'NPS';
  if (n.includes('epf') || n.includes('provident')) return 'EPF';
  if (n.includes('gold') || n.includes('sgb')) return 'Gold & Silver';
  if (n.includes('silver')) return 'Gold & Silver';
  if (n.includes('real estate') || n.includes('flat') || n.includes('plot')) return 'Real Estate';
  if (n.includes('crypto') || n.includes('bitcoin') || n.includes('eth')) return 'Crypto';
  if (n.includes('bond')) return 'Bonds';
  if (n.includes('scss')) return 'SCSS';
  return 'Equity';
}

/**
 * Export data as CSV
 */
export function exportAsCSV(data, filename) {
  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

/**
 * Export data as JSON
 */
export function exportAsJSON(data, filename) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}
