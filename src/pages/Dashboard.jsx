import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet, CreditCard, TrendingUp, TrendingDown, Target, BarChart3,
  PieChart, ArrowUpRight, ArrowDownRight, IndianRupee, Sparkles
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { StatCard } from '../components/shared/StatCard';
import { ProgressBar } from '../components/shared/ProgressBar';
import { Badge, StatusBadge } from '../components/shared/Badge';
import { Button } from '../components/shared/Button';
import { Modal } from '../components/shared/Modal';
import useAuthStore from '../store/authStore';
import useAssetStore from '../store/assetStore';
import useLiabilityStore from '../store/liabilityStore';
import useIncomeStore from '../store/incomeStore';
import useExpenseStore from '../store/expenseStore';
import useGoalStore from '../store/goalStore';
import useEssentialStore from '../store/essentialStore';
import useSnapshotStore from '../store/snapshotStore';
import { formatINR, formatINRFull, formatPercent } from '../utils/formatters';

const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#06b6d4', '#ec4899'];

export default function Dashboard() {
  const navigate = useNavigate();
  const { profile, userType } = useAuthStore();
  const [animateIn, setAnimateIn] = useState(false);
  const [showSnapshotModal, setShowSnapshotModal] = useState(false);

  const { assets, fetchAssets, getTotalValue, getCategoryTotals } = useAssetStore();
  const { liabilities, fetchLiabilities, getTotalOutstanding, getTotalEMI } = useLiabilityStore();
  const { incomes, fetchIncomes, getTotalIncome } = useIncomeStore();
  const { expenses, fetchExpenses, getTotalExpenses } = useExpenseStore();
  const { goals, fetchGoals, getGoalProgress } = useGoalStore();
  const { essentials, fetchEssentials } = useEssentialStore();
  const { snapshots, fetchSnapshots, saveSnapshot } = useSnapshotStore();

  useEffect(() => {
    if (profile?.id) {
      fetchAssets(profile.id);
      fetchLiabilities(profile.id);
      fetchIncomes(profile.id);
      fetchExpenses(profile.id);
      fetchGoals(profile.id);
      fetchEssentials(profile.id);
      fetchSnapshots(profile.id);
    }
  }, [profile?.id, fetchAssets, fetchLiabilities, fetchIncomes, fetchExpenses, fetchGoals, fetchEssentials, fetchSnapshots]);

  useEffect(() => {
    setTimeout(() => setAnimateIn(true), 100);
  }, []);

  const totalAssets = getTotalValue();
  const totalLiabilities = getTotalOutstanding();
  const netWorth = totalAssets - totalLiabilities;
  const totalIncome = getTotalIncome();
  const totalExpenses = getTotalExpenses();
  const savings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;
  const totalEMI = getTotalEMI();

  const handleTakeSnapshot = async () => {
    if (profile?.id) {
      await saveSnapshot(profile.id, netWorth, assets, liabilities);
      setShowSnapshotModal(false);
    }
  };

  const assetCategories = useMemo(() => {
    return getCategoryTotals().map((cat, i) => ({
      ...cat,
      color: COLORS[i % COLORS.length]
    }));
  }, [assets]);

  // Aggregate income/expense by month (last 6 months) for the chart
  const incomeExpenseData = useMemo(() => {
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
      
      data.push({ month: monthStr, income: inc, expenses: exp });
    }
    return data;
  }, [incomes, expenses]);

  const netWorthTrend = useMemo(() => {
    const sorted = [...snapshots].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(-12);
    if (sorted.length === 0) {
       // Mock point for today if no snapshots
       return [{ date: new Date().toLocaleString('default', { month: 'short' }), value: netWorth }];
    }
    return sorted.map(s => ({
      date: new Date(s.date).toLocaleString('default', { month: 'short' }),
      value: Number(s.net_worth)
    }));
  }, [snapshots, netWorth]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-3 shadow-xl" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
          {payload.map((p, i) => (
            <p key={i} className="text-sm" style={{ color: p.color }}>
              {p.name}: {formatINRFull(p.value)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            Welcome back, {profile?.name || 'User'} 👋
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Here's your financial overview as of today
          </p>
          {(profile?.monthly_income || profile?.phone) && (
            <div className="flex gap-2 mt-2">
              {profile?.monthly_income && (
                <Badge variant="default">💰 Base Income: {formatINRFull(profile.monthly_income)}/mo</Badge>
              )}
              {profile?.phone && (
                <Badge variant="outline">📱 {profile.phone}</Badge>
              )}
            </div>
          )}
        </div>
        <Button onClick={() => setShowSnapshotModal(true)}>
          <Sparkles className="w-4 h-4 mr-2" /> Take Snapshot
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <StatCard
          title="Net Worth"
          value={formatINR(netWorth)}
          icon={IndianRupee}
          gradient="linear-gradient(135deg, #e8a020, #c4880a)"
          className="animate-fade-in"
        />
        <StatCard
          title="Total Assets"
          value={formatINR(totalAssets)}
          icon={Wallet}
          className="animate-fade-in"
        />
        <StatCard
          title="Total Liabilities"
          value={formatINR(totalLiabilities)}
          icon={CreditCard}
          className="animate-fade-in"
        />
        <StatCard
          title="Savings Rate"
          value={formatPercent(savingsRate)}
          icon={TrendingUp}
          className="animate-fade-in"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Net Worth Trend */}
        <Card className="lg:col-span-2 animate-fade-in" hover={false}>
          <CardHeader>
            <CardTitle>Net Worth Trend</CardTitle>
            <Badge>Historical</Badge>
          </CardHeader>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={netWorthTrend}>
                <defs>
                  <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <YAxis tickFormatter={(v) => formatINR(v)} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone" dataKey="value" name="Net Worth"
                  stroke="#6366f1" strokeWidth={3} fill="url(#netWorthGradient)"
                  dot={{ r: 4, fill: '#6366f1' }} activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Asset Allocation */}
        <Card className="animate-fade-in" hover={false}>
          <CardHeader>
            <CardTitle>Asset Allocation</CardTitle>
          </CardHeader>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <RePieChart>
                <Pie
                  data={assetCategories.length ? assetCategories : [{name: 'No Assets', value: 1, color: '#ccc'}]}
                  cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  paddingAngle={3} dataKey="value"
                >
                  {(assetCategories.length ? assetCategories : [{name: 'No Assets', value: 1, color: '#ccc'}]).map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => name === 'No Assets' ? 'N/A' : formatINRFull(value)} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2 max-h-32 overflow-y-auto pr-2">
            {assetCategories.length === 0 && (
               <p className="text-center text-sm" style={{ color: 'var(--text-secondary)' }}>No assets yet</p>
            )}
            {assetCategories.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: item.color }} />
                  <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                </div>
                <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{formatINR(item.value)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Income vs Expense + Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expenses */}
        <Card className="animate-fade-in" hover={false}>
          <CardHeader>
            <CardTitle>Income vs Expenses (6M)</CardTitle>
            <Badge variant="success">+{formatPercent(savingsRate)} saved</Badge>
          </CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeExpenseData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <YAxis tickFormatter={(v) => formatINR(v)} tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Goals Progress */}
        <Card className="animate-fade-in" hover={false}>
          <CardHeader>
            <CardTitle>Goals Progress</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/goals')}>View All</Button>
          </CardHeader>
          <div className="space-y-5 max-h-64 overflow-y-auto pr-2">
            {goals.length === 0 && (
               <p className="text-center text-sm py-4" style={{ color: 'var(--text-secondary)' }}>No goals set yet</p>
            )}
            {goals.slice(0, 4).map((goal) => {
              const progress = getGoalProgress(goal, assets);
              return (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{goal.name}</span>
                    </div>
                    <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {formatINR(goal.current_amount)} / {formatINR(goal.target_amount)}
                    </span>
                  </div>
                  <ProgressBar
                    value={goal.current_amount} max={goal.target_amount} showPercent={false} size="sm"
                    color={progress >= 70 ? 'emerald' : progress >= 40 ? 'blue' : 'amber'}
                  />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Financial Essentials */}
      <Card className="animate-fade-in" hover={false}>
        <CardHeader>
          <CardTitle>Financial Essentials</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/essentials')}>Manage</Button>
        </CardHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {essentials.length === 0 && (
             <p className="text-center text-sm py-4 col-span-4" style={{ color: 'var(--text-secondary)' }}>No essentials configured</p>
          )}
          {essentials.slice(0, 4).map((item) => (
            <div key={item.id} className="p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.name}</span>
                <StatusBadge status={item.status} />
              </div>
              <p className="text-xs line-clamp-2" style={{ color: 'var(--text-secondary)' }}>{item.detail || item.rule}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* User-Type Specific Widgets */}
      {userType === 'professional' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="animate-fade-in" hover={false}>
            <CardHeader>
              <CardTitle>💼 Tax Savings (80C)</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              <ProgressBar value={110000} max={150000} label="₹1.1L of ₹1.5L utilized" color="amber" />
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Invest ₹40,000 more in ELSS/PPF/NPS to maximize your 80C deduction
              </p>
            </div>
          </Card>
          <Card className="animate-fade-in" hover={false}>
            <CardHeader>
              <CardTitle>📊 Monthly Cash Flow (All Time)</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Total Income</span>
                <span className="font-semibold text-emerald-500">{formatINRFull(totalIncome)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Total Expenses</span>
                <span className="font-semibold text-red-500">-{formatINRFull(totalExpenses)}</span>
              </div>
              <hr style={{ borderColor: 'var(--border-color)' }} />
              <div className="flex justify-between text-sm font-bold">
                <span style={{ color: 'var(--text-primary)' }}>Net Savings</span>
                <span className={savings >= 0 ? "text-emerald-500" : "text-red-500"}>{formatINRFull(savings)}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Snapshot Modal */}
      <Modal isOpen={showSnapshotModal} onClose={() => setShowSnapshotModal(false)} title="Take Snapshot">
        <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
          Save a historical record of your net worth right now: {formatINRFull(netWorth)}.
        </p>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={() => setShowSnapshotModal(false)}>Cancel</Button>
          <Button onClick={handleTakeSnapshot}>Save Snapshot</Button>
        </div>
      </Modal>
    </div>
  );
}
