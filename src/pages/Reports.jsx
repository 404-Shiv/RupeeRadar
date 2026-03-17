import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge } from '../components/shared/Badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { FileText, Download } from 'lucide-react';
import { formatINRFull } from '../utils/formatters';

const MONTHLY_SUMMARY = [
  { month: 'Oct', income: 138000, expenses: 75000, savings: 63000 },
  { month: 'Nov', income: 140000, expenses: 82000, savings: 58000 },
  { month: 'Dec', income: 155000, expenses: 90000, savings: 65000 },
  { month: 'Jan', income: 143000, expenses: 70000, savings: 73000 },
  { month: 'Feb', income: 158000, expenses: 78000, savings: 80000 },
  { month: 'Mar', income: 163200, expenses: 89500, savings: 73700 },
];

const YOY_DATA = [
  { year: 'FY22', netWorth: 450000 },
  { year: 'FY23', netWorth: 780000 },
  { year: 'FY24', netWorth: 1080000 },
  { year: 'FY25', netWorth: 1360000 },
];

export default function Reports() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Reports</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Financial summaries and analysis</p>
        </div>
        <Button size="sm"><Download className="w-4 h-4" /> Export PDF</Button>
      </div>

      {/* Monthly Summary */}
      <Card hover={false}>
        <CardHeader>
          <CardTitle>Monthly Financial Summary</CardTitle>
          <Badge>Last 6 months</Badge>
        </CardHeader>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY_SUMMARY}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <YAxis tickFormatter={(v) => `₹${(v/1000)}K`} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <Tooltip formatter={(v) => formatINRFull(v)} />
              <Bar dataKey="income" name="Income" fill="#10b981" radius={[3, 3, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#f87171" radius={[3, 3, 0, 0]} />
              <Bar dataKey="savings" name="Savings" fill="#6366f1" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Year-over-Year */}
      <Card hover={false}>
        <CardHeader>
          <CardTitle>Year-over-Year Net Worth</CardTitle>
        </CardHeader>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={YOY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="year" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <YAxis tickFormatter={(v) => `₹${(v/100000)}L`} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
              <Tooltip formatter={(v) => formatINRFull(v)} />
              <Line type="monotone" dataKey="netWorth" name="Net Worth" stroke="#6366f1" strokeWidth={3}
                dot={{ r: 6, fill: '#6366f1' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Tax Summary */}
      <Card hover={false}>
        <CardHeader><CardTitle>Tax-Saving Investments (FY 2025-26)</CardTitle></CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                {['Section', 'Investment', 'Amount', 'Max Limit'].map((h) => (
                  <th key={h} className="text-left py-3 px-4 font-medium" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { section: '80C', inv: 'PPF + ELSS + EPF', amount: 110000, limit: 150000 },
                { section: '80D', inv: 'Health Insurance', amount: 25000, limit: 75000 },
                { section: '80CCD(1B)', inv: 'NPS', amount: 30000, limit: 50000 },
              ].map((row) => (
                <tr key={row.section} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td className="py-3 px-4 font-semibold" style={{ color: 'var(--text-primary)' }}>{row.section}</td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>{row.inv}</td>
                  <td className="py-3 px-4 font-medium text-emerald-500">{formatINRFull(row.amount)}</td>
                  <td className="py-3 px-4" style={{ color: 'var(--text-tertiary)' }}>{formatINRFull(row.limit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
