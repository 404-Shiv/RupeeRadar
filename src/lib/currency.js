const CURRENCY_SYMBOLS = {
  INR: '₹', USD: '$', EUR: '€', GBP: '£', JPY: '¥', SGD: 'S$', AED: 'د.إ', CAD: 'C$', AUD: 'A$',
};

const SUPPORTED_CURRENCIES = [
  'INR', 'USD', 'EUR', 'GBP', 'JPY', 'SGD', 'AED', 'CAD', 'AUD', 'CHF',
  'CNY', 'HKD', 'KRW', 'MYR', 'THB', 'SAR', 'QAR', 'KWD', 'BHD', 'OMR',
];

let cachedRates = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 6 * 60 * 60 * 1000; // 6 hours

/**
 * Get FX rates (with 6-hour caching)
 */
export async function getFXRates() {
  const now = Date.now();
  if (cachedRates && now - cacheTimestamp < CACHE_DURATION) {
    return cachedRates;
  }

  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/INR');
    const data = await response.json();
    cachedRates = data.rates;
    cacheTimestamp = now;
    return cachedRates;
  } catch {
    // Fallback rates
    return { INR: 1, USD: 0.012, EUR: 0.011, GBP: 0.0095, SGD: 0.016 };
  }
}

/**
 * Convert amount from one currency to INR
 */
export async function convertToINR(amount, fromCurrency) {
  if (fromCurrency === 'INR') return amount;
  const rates = await getFXRates();
  if (!rates[fromCurrency]) return amount;
  return amount / rates[fromCurrency];
}

/**
 * Get currency symbol
 */
export function getCurrencySymbol(code) {
  return CURRENCY_SYMBOLS[code] || code;
}

/**
 * Get list of supported currencies
 */
export function getSupportedCurrencies() {
  return SUPPORTED_CURRENCIES;
}

export default { getFXRates, convertToINR, getCurrencySymbol, getSupportedCurrencies };
