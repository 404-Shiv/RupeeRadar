import { useState, useEffect, useMemo } from 'react';
import {
  ArrowUpRight, ArrowDownRight, BarChart3, TrendingUp, Wallet, Filter
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import useAuthStore from '../store/authStore';
import useIncomeStore from '../store/incomeStore';
import useExpenseStore from '../store/expenseStore';
import { Button } from '../components/shared/Button';

const GoldTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: '#1a1a2e', border: '1px solid rgba(212,160,25,0.2)',
        borderRadius: '10px', padding: '10px 14px', boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
      }}>
        <p style={{ color: '#9a9aaf', fontSize: '0.75rem', marginBottom: 4 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color, fontSize: '0.8rem', fontWeight: 600 }}>
            {p.name}: ₹ {Number(p.value).toLocaleString('en-IN')}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function CashFlow() {
  const { profile } = useAuthStore();
  const { incomes, fetchIncomes, getTotalIncome } = useIncomeStore();
  const { expenses, fetchExpenses, getTotalExpenses } = useExpenseStore();
  
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');

  useEffect(() => {
    if (profile?.id) {
      if (filterMonth && filterYear) {
        fetchIncomes(profile.id, Number(filterMonth), Number(filterYear));
        fetchExpenses(profile.id, Number(filterMonth), Number(filterYear));
      } else {
        fetchIncomes(profile.id);
        fetchExpenses(profile.id);
      }
    }
  }, [profile?.id, filterMonth, filterYear, fetchIncomes, fetchExpenses]);

  const totalInflow = getTotalIncome();
  const totalOutflow = getTotalExpenses();
  const surplus = totalInflow - totalOutflow;

  // Chart data for last 6 months based on available data
  const chartData = useMemo(() => {
    const data = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthStr = d.toLocaleString('default', { month: 'short' });
      const year = d.getFullYear();
      const month = d.getMonth() + 1;
      
      const inc = incomes.filter(inc => {
        const dInc = new Date(inc.date);
        return dInc.getMonth() + 1 === month && dInc.getFullYear() === year;
      }).reduce((sum, item) => sum + Number(item.amount), 0);
      
      const exp = expenses.filter(exp => {
        const dExp = new Date(exp.date);
        return dExp.getMonth() + 1 === month && dExp.getFullYear() === year;
      }).reduce((sum, item) => sum + Number(item.amount), 0);
      
      data.push({ month: monthStr, inflow: inc, outflow: exp });
    }
    return data;
  }, [incomes, expenses]);

  const clearFilter = () => {
    setFilterMonth('');
    setFilterYear('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Cash Flow</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
            Comprehensive view of your capital movements
          </p>
        </div>
        
        <div className="flex gap-2 items-center">
          <select 
            value={filterMonth} 
            onChange={(e) => setFilterMonth(e.target.value)}
            className="bg-transparent border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-sm"
            style={{ color: 'var(--text-primary)' }}
          >
            <option value="">Month</option>
            {Array.from({ length: 12 }, (_, i) => (
              <option key={i+1} value={i+1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
            ))}
          </select>
          <select 
            value={filterYear} 
            onChange={(e) => setFilterYear(e.target.value)}
            className="bg-transparent border border-[var(--border-color)] rounded-lg px-3 py-1.5 text-sm"
            style={{ color: 'var(--text-primary)' }}
          >
            <option value="">Year</option>
            <option value="2026">2026</option>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>
          {(filterMonth || filterYear) && (
            <Button variant="outline" size="sm" onClick={clearFilter}>Clear</Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 stagger-children">
        <div className="sovereign-card-gold p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(52, 211, 153, 0.12)' }}>
              <ArrowUpRight className="w-[18px] h-[18px]" style={{ color: '#34d399' }} />
            </div>
          </div>
          <p className="tracking-sovereign mb-1">Total Inflow</p>
          <p className="text-xl font-bold" style={{ color: '#34d399' }}>₹ {totalInflow.toLocaleString('en-IN')}</p>
        </div>

        <div className="sovereign-card p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(251, 113, 133, 0.12)' }}>
              <ArrowDownRight className="w-[18px] h-[18px]" style={{ color: '#fb7185' }} />
            </div>
          </div>
          <p className="tracking-sovereign mb-1">Total Outflow</p>
          <p className="text-xl font-bold" style={{ color: '#fb7185' }}>₹ {totalOutflow.toLocaleString('en-IN')}</p>
        </div>

        <div className="sovereign-card p-5 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(212, 160, 25, 0.12)' }}>
              <Wallet className="w-[18px] h-[18px]" style={{ color: '#d4a019' }} />
            </div>
          </div>
          <p className="tracking-sovereign mb-1">Net Surplus</p>
          <p className="text-xl font-bold" style={{ color: '#d4a019' }}>₹ {surplus.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="sovereign-card p-6 animate-fade-in">
        <h3 className="text-base font-bold mb-1" style={{ color: 'var(--text-primary)' }}>6-Month Trend</h3>
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.75rem', marginBottom: '1rem' }}>Capital flow analysis</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={4} barSize={22}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5a5a72', fontWeight: 600 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `₹${v/1000}k`} tick={{ fontSize: 11, fill: '#5a5a72' }} axisLine={false} tickLine={false} />
              <Tooltip content={<GoldTooltip />} />
              <Bar dataKey="inflow" name="Inflow" fill="#34d399" radius={[4, 4, 0, 0]} />
              <Bar dataKey="outflow" name="Outflow" fill="rgba(251, 113, 133, 0.5)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Transaction History */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
         <div className="sovereign-card p-6">
            <h3 className="text-base font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Recent Incomes</h3>
            <div className="space-y-3">
               {incomes.length === 0 && <p className="text-sm text-center py-4 text-[var(--text-secondary)]">No incomes found</p>}
               {incomes.slice(0, 5).map(inc => (
                  <div key={inc.id} className="flex justify-between items-center p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                     <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{inc.source || inc.category}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{new Date(inc.date).toLocaleDateString()}</p>
                     </div>
                     <span className="text-emerald-500 font-bold">+₹{Number(inc.amount).toLocaleString('en-IN')}</span>
                  </div>
               ))}
            </div>
         </div>
         <div className="sovereign-card p-6">
            <h3 className="text-base font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Recent Expenses</h3>
            <div className="space-y-3">
               {expenses.length === 0 && <p className="text-sm text-center py-4 text-[var(--text-secondary)]">No expenses found</p>}
               {expenses.slice(0, 5).map(exp => (
                  <div key={exp.id} className="flex justify-between items-center p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]">
                     <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{exp.category}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{new Date(exp.date).toLocaleDateString()}</p>
                     </div>
                     <span className="text-red-500 font-bold">-₹{Number(exp.amount).toLocaleString('en-IN')}</span>
                  </div>
               ))}
            </div>
         </div>
      </div>
    </div>
  );
}
