import { useState } from 'react';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Input } from '../components/shared/Input';
import { Button } from '../components/shared/Button';
import { formatINRFull, formatPercent } from '../utils/formatters';
import { calculateSIP, calculateEMI, calculateFDMaturity, calculateRetirementCorpus, calculateInflationImpact, calculateTax, calculateCAGR } from '../lib/calculations';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const CALCULATORS = [
  { id: 'sip', name: 'SIP Calculator', icon: '📈', description: 'Calculate SIP returns' },
  { id: 'fd', name: 'FD Maturity', icon: '🏦', description: 'Fixed deposit maturity value' },
  { id: 'emi', name: 'Loan EMI', icon: '💳', description: 'Calculate monthly EMI' },
  { id: 'retirement', name: 'Retirement Corpus', icon: '🏖️', description: 'How much you need to retire' },
  { id: 'inflation', name: 'Inflation Impact', icon: '📊', description: 'How inflation affects your money' },
  { id: 'tax', name: 'Tax Comparison', icon: '🧾', description: 'Old vs New tax regime' },
  { id: 'cagr', name: 'CAGR Calculator', icon: '📐', description: 'Compound annual growth rate' },
];

export default function Calculators() {
  const [active, setActive] = useState('sip');
  const [sipData, setSipData] = useState({ monthly: 10000, rate: 12, years: 10 });
  const [fdData, setFdData] = useState({ principal: 500000, rate: 7.1, years: 3 });
  const [emiData, setEmiData] = useState({ principal: 5000000, rate: 8.5, tenure: 240 });
  const [retData, setRetData] = useState({ expenses: 50000, toRetire: 25, inRetire: 25 });
  const [infData, setInfData] = useState({ value: 1000000, rate: 6, years: 10 });
  const [taxData, setTaxData] = useState({ income: 1500000, ded80c: 150000, ded80d: 25000, hra: 0 });
  const [cagrData, setCagrData] = useState({ begin: 100000, end: 250000, years: 5 });

  const sipResult = calculateSIP(sipData.monthly, sipData.rate, sipData.years);
  const fdResult = calculateFDMaturity(fdData.principal, fdData.rate, fdData.years);
  const emiResult = calculateEMI(emiData.principal, emiData.rate, emiData.tenure);
  const retResult = calculateRetirementCorpus(retData.expenses, retData.toRetire, retData.inRetire);
  const infResult = calculateInflationImpact(infData.value, infData.rate, infData.years);
  const taxResult = calculateTax(taxData.income, taxData.ded80c, taxData.ded80d, taxData.hra);
  const cagrResult = calculateCAGR(cagrData.begin, cagrData.end, cagrData.years);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Financial Calculators</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Plan and project your financial future</p>
      </div>

      {/* Calculator Selector */}
      <div className="flex flex-wrap gap-2">
        {CALCULATORS.map((calc) => (
          <button key={calc.id} onClick={() => setActive(calc.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${active === calc.id ? 'gradient-primary text-white shadow-lg' : ''}`}
            style={active !== calc.id ? { background: 'var(--card-bg)', color: 'var(--text-secondary)', border: '1px solid var(--border-color)' } : undefined}>
            <span>{calc.icon}</span> {calc.name}
          </button>
        ))}
      </div>

      {/* SIP Calculator */}
      {active === 'sip' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6" hover={false}>
            <CardTitle>SIP Return Calculator</CardTitle>
            <div className="space-y-5 mt-4">
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Monthly Investment: {formatINRFull(sipData.monthly)}</label>
                <input type="range" min="500" max="200000" step="500" value={sipData.monthly}
                  onChange={(e) => setSipData({ ...sipData, monthly: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Expected Return: {sipData.rate}% p.a.</label>
                <input type="range" min="1" max="30" step="0.5" value={sipData.rate}
                  onChange={(e) => setSipData({ ...sipData, rate: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Time Period: {sipData.years} years</label>
                <input type="range" min="1" max="40" value={sipData.years}
                  onChange={(e) => setSipData({ ...sipData, years: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
            </div>
          </Card>
          <Card className="p-6" hover={false}>
            <CardTitle>Results</CardTitle>
            <div className="mt-4 space-y-4">
              <div className="text-center p-6 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Value</p>
                <p className="text-3xl font-bold gradient-text">{formatINRFull(sipResult.futureValue)}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Invested</p>
                  <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(sipResult.totalInvested)}</p>
                </div>
                <div className="p-4 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Returns</p>
                  <p className="font-bold text-emerald-500">{formatINRFull(sipResult.returns)}</p>
                </div>
              </div>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={[{ name: 'Invested', value: sipResult.totalInvested }, { name: 'Returns', value: sipResult.returns }]}
                      cx="50%" cy="50%" innerRadius={40} outerRadius={70} dataKey="value" paddingAngle={3}>
                      <Cell fill="#6366f1" /><Cell fill="#10b981" />
                    </Pie>
                    <Tooltip formatter={(v) => formatINRFull(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* FD Calculator */}
      {active === 'fd' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6" hover={false}>
            <CardTitle>FD Maturity Calculator</CardTitle>
            <div className="space-y-5 mt-4">
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Principal: {formatINRFull(fdData.principal)}</label>
                <input type="range" min="10000" max="10000000" step="10000" value={fdData.principal}
                  onChange={(e) => setFdData({ ...fdData, principal: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Interest Rate: {fdData.rate}% p.a.</label>
                <input type="range" min="3" max="10" step="0.1" value={fdData.rate}
                  onChange={(e) => setFdData({ ...fdData, rate: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Tenure: {fdData.years} years</label>
                <input type="range" min="1" max="10" value={fdData.years}
                  onChange={(e) => setFdData({ ...fdData, years: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
            </div>
          </Card>
          <Card className="p-6" hover={false}>
            <CardTitle>Maturity Value</CardTitle>
            <div className="mt-4 text-center p-8 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>You will receive</p>
              <p className="text-4xl font-bold gradient-text mb-2">{formatINRFull(fdResult)}</p>
              <p className="text-sm text-emerald-500 font-medium">
                Interest earned: {formatINRFull(fdResult - fdData.principal)}
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* EMI Calculator */}
      {active === 'emi' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6" hover={false}>
            <CardTitle>Loan EMI Calculator</CardTitle>
            <div className="space-y-5 mt-4">
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Loan Amount: {formatINRFull(emiData.principal)}</label>
                <input type="range" min="100000" max="50000000" step="100000" value={emiData.principal}
                  onChange={(e) => setEmiData({ ...emiData, principal: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Interest Rate: {emiData.rate}% p.a.</label>
                <input type="range" min="5" max="20" step="0.1" value={emiData.rate}
                  onChange={(e) => setEmiData({ ...emiData, rate: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Tenure: {emiData.tenure} months ({(emiData.tenure / 12).toFixed(0)} yrs)</label>
                <input type="range" min="12" max="360" step="12" value={emiData.tenure}
                  onChange={(e) => setEmiData({ ...emiData, tenure: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
            </div>
          </Card>
          <Card className="p-6" hover={false}>
            <CardTitle>Monthly EMI</CardTitle>
            <div className="mt-4 text-center p-8 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Your monthly EMI</p>
              <p className="text-4xl font-bold gradient-text mb-2">{formatINRFull(emiResult)}</p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Total payable: {formatINRFull(emiResult * emiData.tenure)} | Interest: {formatINRFull(emiResult * emiData.tenure - emiData.principal)}
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Retirement Calculator */}
      {active === 'retirement' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6" hover={false}>
            <CardTitle>Retirement Corpus Calculator</CardTitle>
            <div className="space-y-5 mt-4">
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Monthly Expenses: {formatINRFull(retData.expenses)}</label>
                <input type="range" min="10000" max="500000" step="5000" value={retData.expenses}
                  onChange={(e) => setRetData({ ...retData, expenses: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Years to Retirement: {retData.toRetire}</label>
                <input type="range" min="1" max="40" value={retData.toRetire}
                  onChange={(e) => setRetData({ ...retData, toRetire: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Years in Retirement: {retData.inRetire}</label>
                <input type="range" min="5" max="40" value={retData.inRetire}
                  onChange={(e) => setRetData({ ...retData, inRetire: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
            </div>
          </Card>
          <Card className="p-6" hover={false}>
            <CardTitle>Required Corpus</CardTitle>
            <div className="mt-4 text-center p-8 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>You will need</p>
              <p className="text-4xl font-bold gradient-text">{formatINRFull(retResult)}</p>
              <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>Assuming 6% inflation, 8% returns</p>
            </div>
          </Card>
        </div>
      )}

      {/* Tax Calculator */}
      {active === 'tax' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6" hover={false}>
            <CardTitle>Tax Comparison (Old vs New Regime)</CardTitle>
            <div className="space-y-4 mt-4">
              <Input label="Annual Income (₹)" type="number" value={taxData.income}
                onChange={(e) => setTaxData({ ...taxData, income: +e.target.value })} />
              <Input label="80C Deductions (₹)" type="number" value={taxData.ded80c}
                onChange={(e) => setTaxData({ ...taxData, ded80c: +e.target.value })} />
              <Input label="80D Deductions (₹)" type="number" value={taxData.ded80d}
                onChange={(e) => setTaxData({ ...taxData, ded80d: +e.target.value })} />
            </div>
          </Card>
          <Card className="p-6" hover={false}>
            <CardTitle>Tax Comparison</CardTitle>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="p-6 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
                <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Old Regime</p>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(taxResult.oldRegime)}</p>
              </div>
              <div className="p-6 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
                <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>New Regime</p>
                <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(taxResult.newRegime)}</p>
              </div>
            </div>
            <div className={`mt-4 p-4 rounded-xl text-center ${taxResult.savings > 0 ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {taxResult.savings > 0 ? '✅ Old regime saves you' : '✅ New regime saves you'}
              </p>
              <p className={`text-xl font-bold ${taxResult.savings > 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                {formatINRFull(Math.abs(taxResult.savings))}
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Inflation Calculator */}
      {active === 'inflation' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6" hover={false}>
            <CardTitle>Inflation Impact Calculator</CardTitle>
            <div className="space-y-5 mt-4">
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Current Value: {formatINRFull(infData.value)}</label>
                <input type="range" min="10000" max="10000000" step="10000" value={infData.value}
                  onChange={(e) => setInfData({ ...infData, value: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Inflation Rate: {infData.rate}%</label>
                <input type="range" min="1" max="15" step="0.5" value={infData.rate}
                  onChange={(e) => setInfData({ ...infData, rate: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Years: {infData.years}</label>
                <input type="range" min="1" max="30" value={infData.years}
                  onChange={(e) => setInfData({ ...infData, years: +e.target.value })} className="w-full accent-primary-500 mt-1" />
              </div>
            </div>
          </Card>
          <Card className="p-6" hover={false}>
            <CardTitle>Impact</CardTitle>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="p-6 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
                <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Future Cost</p>
                <p className="text-xl font-bold text-red-500">{formatINRFull(infResult.futureValue)}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>What it will cost</p>
              </div>
              <div className="p-6 rounded-xl text-center" style={{ background: 'var(--bg-tertiary)' }}>
                <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Real Value</p>
                <p className="text-xl font-bold text-amber-500">{formatINRFull(infResult.realValue)}</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>What ₹{(infData.value / 100000).toFixed(0)}L will buy</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* CAGR Calculator */}
      {active === 'cagr' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6" hover={false}>
            <CardTitle>CAGR Calculator</CardTitle>
            <div className="space-y-4 mt-4">
              <Input label="Beginning Value (₹)" type="number" value={cagrData.begin}
                onChange={(e) => setCagrData({ ...cagrData, begin: +e.target.value })} />
              <Input label="Ending Value (₹)" type="number" value={cagrData.end}
                onChange={(e) => setCagrData({ ...cagrData, end: +e.target.value })} />
              <Input label="Number of Years" type="number" value={cagrData.years}
                onChange={(e) => setCagrData({ ...cagrData, years: +e.target.value })} />
            </div>
          </Card>
          <Card className="p-6" hover={false}>
            <CardTitle>CAGR Result</CardTitle>
            <div className="mt-4 text-center p-8 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
              <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>Compound Annual Growth Rate</p>
              <p className="text-5xl font-bold gradient-text">{cagrResult.toFixed(2)}%</p>
              <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>per year</p>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
