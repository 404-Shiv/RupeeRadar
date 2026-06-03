import { useState, useEffect } from 'react';
import { Plus, TrendingUp, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';
import { Input, Select } from '../components/shared/Input';
import { EmptyState } from '../components/shared/EmptyState';
import { formatINRFull, formatDate } from '../utils/formatters';
import useAuthStore from '../store/authStore';
import { useForm } from 'react-hook-form';

const INCOME_CATEGORIES = {
  student: ['Allowance', 'Stipend', 'Scholarship', 'Part-time', 'Freelance', 'Other'],
  professional: ['Salary', 'Bonus', 'Freelance', 'Rental', 'Dividends', 'Other'],
  adult: ['Salary', 'Spouse Income', 'Rental', 'Business', 'Dividends', 'Other'],
  senior: ['Pension', 'FD Interest', 'Rental', 'Annuity', 'Family Support', 'Other'],
};

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];

const DEMO_INCOME = [
  { id: '1', category: 'Salary', amount: 125000, date: '2026-03-01', currency: 'INR', notes: 'March salary' },
  { id: '2', category: 'Dividends', amount: 5200, date: '2026-03-10', currency: 'INR', notes: 'HDFC Bank div' },
  { id: '3', category: 'Freelance', amount: 15000, date: '2026-02-15', currency: 'INR', notes: 'Web project' },
  { id: '4', category: 'Rental', amount: 18000, date: '2026-03-05', currency: 'INR', notes: 'Flat 2BHK rent' },
  { id: '5', category: 'Salary', amount: 125000, date: '2026-02-01', currency: 'INR' },
  { id: '6', category: 'Rental', amount: 18000, date: '2026-02-05', currency: 'INR' },
];

const DEMO_TREND = [
  { month: 'Oct', total: 138000 }, { month: 'Nov', total: 140000 },
  { month: 'Dec', total: 155000 }, { month: 'Jan', total: 143000 },
  { month: 'Feb', total: 158000 }, { month: 'Mar', total: 163200 },
];

export default function Income() {
  const [showForm, setShowForm] = useState(false);
  const [incomes, setIncomes] = useState(() => {
    const saved = localStorage.getItem('rupeeradar_incomes');
    return saved ? JSON.parse(saved) : DEMO_INCOME;
  });

  useEffect(() => {
    localStorage.setItem('rupeeradar_incomes', JSON.stringify(incomes));
  }, [incomes]);

  const { userType } = useAuthStore();
  const { register, handleSubmit, reset } = useForm();
  const categories = INCOME_CATEGORIES[userType] || INCOME_CATEGORIES.professional;

  const totalIncome = incomes.reduce((s, i) => s + Number(i.amount), 0);

  const categoryData = categories.map((cat) => ({
    name: cat,
    value: incomes.filter((i) => i.category === cat).reduce((s, i) => s + Number(i.amount), 0),
  })).filter((c) => c.value > 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Income</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Track all your income sources</p>
        </div>
        <Button size="sm" onClick={() => { reset(); setShowForm(true); }}>
          <Plus className="w-4 h-4" /> Add Income
        </Button>
      </div>

      <Card className="p-5">
        <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Income (All Time)</p>
        <p className="text-3xl font-bold text-emerald-500">{formatINRFull(totalIncome)}</p>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <Card hover={false}>
          <CardHeader><CardTitle>Income by Category</CardTitle></CardHeader>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {categoryData.map((_, i) => (<Cell key={i} fill={COLORS[i % COLORS.length]} />))}
                </Pie>
                <Tooltip formatter={(v) => formatINRFull(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {categoryData.map((item, i) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                </div>
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{formatINRFull(item.value)}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Trend */}
        <Card hover={false}>
          <CardHeader><CardTitle>Monthly Trend</CardTitle></CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <YAxis tickFormatter={(v) => `₹${(v/1000)}K`} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <Tooltip formatter={(v) => formatINRFull(v)} />
                <Bar dataKey="total" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Income List */}
      <Card hover={false}>
        <CardHeader><CardTitle>Recent Entries</CardTitle></CardHeader>
        <div className="space-y-3">
          {incomes.map((income) => (
            <div key={income.id} className="flex items-center justify-between p-3 rounded-xl hover:opacity-90 transition"
              style={{ background: 'var(--bg-tertiary)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center gradient-accent text-white">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{income.category}</p>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{formatDate(income.date)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-emerald-500">{formatINRFull(income.amount)}</span>
                <button onClick={() => setIncomes(incomes.filter(i => i.id !== income.id))} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30">
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add Income">
        <form onSubmit={handleSubmit((data) => {
          setIncomes([{ id: crypto.randomUUID(), ...data, amount: Number(data.amount) }, ...incomes]);
          setShowForm(false);
          reset();
        })} className="space-y-4">
          <Select label="Category" {...register('category')}
            options={categories.map((c) => ({ value: c, label: c }))} placeholder="Select category" />
          <Input label="Amount (₹)" type="number" {...register('amount')} placeholder="125000" required />
          <Input label="Date" type="date" {...register('date')} required />
          <Input label="Notes" {...register('notes')} placeholder="Optional notes" />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit">Add Income</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
