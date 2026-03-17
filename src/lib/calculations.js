/**
 * Calculate net worth from assets and liabilities
 */
export function calculateNetWorth(assets, liabilities) {
  const totalAssets = assets.reduce((sum, a) => sum + (Number(a.current_value) || 0), 0);
  const totalLiabilities = liabilities.reduce((sum, l) => sum + (Number(l.outstanding) || 0), 0);
  return { totalAssets, totalLiabilities, netWorth: totalAssets - totalLiabilities };
}

/**
 * Group assets by category and calculate totals
 */
export function groupAssetsByCategory(assets) {
  const groups = {};
  assets.forEach((asset) => {
    const cat = asset.category || 'Other';
    if (!groups[cat]) groups[cat] = { category: cat, total: 0, count: 0, assets: [] };
    groups[cat].total += Number(asset.current_value) || 0;
    groups[cat].count++;
    groups[cat].assets.push(asset);
  });
  return Object.values(groups).sort((a, b) => b.total - a.total);
}

/**
 * Calculate CAGR (Compound Annual Growth Rate)
 */
export function calculateCAGR(beginningValue, endingValue, years) {
  if (beginningValue <= 0 || years <= 0) return 0;
  return (Math.pow(endingValue / beginningValue, 1 / years) - 1) * 100;
}

/**
 * SIP Calculator
 */
export function calculateSIP(monthlyAmount, annualRate, years) {
  const monthlyRate = annualRate / 12 / 100;
  const months = years * 12;
  const futureValue = monthlyAmount * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) * (1 + monthlyRate);
  const totalInvested = monthlyAmount * months;
  return { futureValue: Math.round(futureValue), totalInvested, returns: Math.round(futureValue - totalInvested) };
}

/**
 * EMI Calculator
 */
export function calculateEMI(principal, annualRate, tenureMonths) {
  if (annualRate === 0) return Math.round(principal / tenureMonths);
  const monthlyRate = annualRate / 12 / 100;
  const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
    (Math.pow(1 + monthlyRate, tenureMonths) - 1);
  return Math.round(emi);
}

/**
 * FD Maturity Calculator
 */
export function calculateFDMaturity(principal, annualRate, years, compoundingFrequency = 4) {
  const n = compoundingFrequency;
  const maturity = principal * Math.pow(1 + annualRate / (100 * n), n * years);
  return Math.round(maturity);
}

/**
 * Retirement Corpus Calculator
 */
export function calculateRetirementCorpus(monthlyExpenses, yearsToRetirement, yearsInRetirement, inflationRate = 6, returnRate = 8) {
  const futureMonthlyExpense = monthlyExpenses * Math.pow(1 + inflationRate / 100, yearsToRetirement);
  const annualExpense = futureMonthlyExpense * 12;
  const realReturn = ((1 + returnRate / 100) / (1 + inflationRate / 100) - 1);
  const corpus = annualExpense * ((1 - Math.pow(1 + realReturn, -yearsInRetirement)) / realReturn);
  return Math.round(corpus);
}

/**
 * Inflation Impact Calculator
 */
export function calculateInflationImpact(currentValue, inflationRate, years) {
  const futureValue = currentValue * Math.pow(1 + inflationRate / 100, years);
  const realValue = currentValue / Math.pow(1 + inflationRate / 100, years);
  return { futureValue: Math.round(futureValue), realValue: Math.round(realValue) };
}

/**
 * Savings rate calculator
 */
export function calculateSavingsRate(income, expenses) {
  if (!income || income === 0) return 0;
  return ((income - expenses) / income) * 100;
}

/**
 * Tax calculation - Old vs New regime comparison (FY 2024-25)
 */
export function calculateTax(income, deductions80C = 0, deductions80D = 0, hra = 0) {
  // Old Regime
  const taxableOld = Math.max(0, income - Math.min(deductions80C, 150000) - Math.min(deductions80D, 75000) - hra - 50000);
  let oldTax = 0;
  if (taxableOld > 250000) oldTax += Math.min(taxableOld - 250000, 250000) * 0.05;
  if (taxableOld > 500000) oldTax += Math.min(taxableOld - 500000, 500000) * 0.2;
  if (taxableOld > 1000000) oldTax += (taxableOld - 1000000) * 0.3;

  // New Regime (FY 2024-25)
  const taxableNew = Math.max(0, income - 75000);
  let newTax = 0;
  if (taxableNew > 300000) newTax += Math.min(taxableNew - 300000, 400000) * 0.05;
  if (taxableNew > 700000) newTax += Math.min(taxableNew - 700000, 300000) * 0.1;
  if (taxableNew > 1000000) newTax += Math.min(taxableNew - 1000000, 200000) * 0.15;
  if (taxableNew > 1200000) newTax += Math.min(taxableNew - 1200000, 300000) * 0.2;
  if (taxableNew > 1500000) newTax += (taxableNew - 1500000) * 0.3;

  // Add cess
  oldTax = Math.round(oldTax * 1.04);
  newTax = Math.round(newTax * 1.04);

  return { oldRegime: oldTax, newRegime: newTax, savings: oldTax - newTax };
}
