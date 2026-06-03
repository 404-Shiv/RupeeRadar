import { useState, useEffect } from 'react';
import { Plus, TrendingDown, Trash2 } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Modal } from '../components/shared/Modal';
import { Input, Select } from '../components/shared/Input';
import { formatINRFull, formatDate } from '../utils/formatters';
import { useForm } from 'react-hook-form';

const EXPENSE_CATEGORIES = [
  'Rent', 'Groceries', 'EMI', 'Utilities', 'Entertainment', 'Travel',
  'Medical', 'Education', 'Subscriptions', 'Shopping', 'Dining', 'Other',
];



const COLORS = ['#ef4444', '#f59e0b', '#6366f1', '#10b981', '#ec4899', '#06b6d4', '#8b5cf6', '#14b8a6'];

const DEMO_EXPENSES = [
  { id: '1', category: 'Rent', amount: 25000, date: '2026-03-01', notes: 'Monthly rent' },
  { id: '2', category: 'Groceries', amount: 8500, date: '2026-03-05' },
  { id: '3', category: 'EMI', amount: 38000, date: '2026-03-05', notes: 'Home loan EMI' },
  { id: '4', category: 'Utilities', amount: 3500, date: '2026-03-07' },
  { id: '5', category: 'Entertainment', amount: 4000, date: '2026-03-10' },
  { id: '6', category: 'Subscriptions', amount: 2500, date: '2026-03-01', notes: 'Netflix, Spotify, etc.' },
  { id: '7', category: 'Dining', amount: 6000, date: '2026-03-12' },
  { id: '8', category: 'Medical', amount: 2000, date: '2026-03-15' },
];

const DEMO_TREND = [
  { month: 'Oct', total: 75000 }, { month: 'Nov', total: 82000 },
  { month: 'Dec', total: 90000 }, { month: 'Jan', total: 70000 },
  { month: 'Feb', total: 78000 }, { month: 'Mar', total: 89500 },
];

export default function Expenses() {
  const [showForm, setShowForm] = useState(false);
  const [expenses, setExpenses] = useState(() => {
    const saved = localStorage.getItem('rupeeradar_expenses');
    return saved ? JSON.parse(saved) : DEMO_EXPENSES;
  });

  useEffect(() => {
    localStorage.setItem('rupeeradar_expenses', JSON.stringify(expenses));
  }, [expenses]);

  const { register, handleSubmit, reset } = useForm();

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  const categoryData = EXPENSE_CATEGORIES.map((cat) => ({
    name: cat,
    value: expenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0),
  })).filter((c) => c.value > 0);

  const handleDeleteExpense = (expenseId) => {
    setExpenses(expenses.filter((e) => e.id !== expenseId));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Expenses</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Monitor and categorize your spending</p>
        </div>
        <Button size="sm" onClick={() => { reset(); setShowForm(true); }}>
          <Plus className="w-4 h-4" /> Add Expense
        </Button>
      </div>

      <Card className="p-5">
        <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Expenses (This Month)</p>
        <p className="text-3xl font-bold text-red-500">{formatINRFull(totalExpenses)}</p>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card hover={false}>
          <CardHeader><CardTitle>Expense Breakdown</CardTitle></CardHeader>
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

        <Card hover={false}>
          <CardHeader><CardTitle>Monthly Trend</CardTitle></CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_TREND}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <YAxis tickFormatter={(v) => `₹${(v/1000)}K`} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <Tooltip formatter={(v) => formatINRFull(v)} />
                <Bar dataKey="total" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card hover={false}>
        <CardHeader><CardTitle>Recent Entries</CardTitle></CardHeader>
        <div className="space-y-3">
          {expenses.map((exp) => (
            <div key={exp.id} className="flex items-center justify-between p-3 rounded-xl hover:opacity-90 transition"
              style={{ background: 'var(--bg-tertiary)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ background: 'var(--card-bg)' }}>
                  {exp.category}
                </div>
                <div>
                  <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{exp.category}</p>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{formatDate(exp.date)}{exp.notes ? ` • ${exp.notes}` : ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-red-500">-{formatINRFull(exp.amount)}</span>
                <button onClick={() => handleDeleteExpense(exp.id)} className="p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30">
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add Expense">
        <form onSubmit={handleSubmit((data) => {
          setExpenses([{ id: crypto.randomUUID(), ...data, amount: Number(data.amount) }, ...expenses]);
          setShowForm(false);
          reset();
        })} className="space-y-4">
          <Select label="Category" {...register('category')}
            options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))} placeholder="Select" />
          <Input label="Amount (₹)" type="number" {...register('amount')} placeholder="5000" required />
          <Input label="Date" type="date" {...register('date')} required />
          <Input label="Notes" {...register('notes')} placeholder="Optional" />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit">Add Expense</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
