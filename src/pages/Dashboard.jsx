import { useState, useEffect } from 'react';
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
import useAuthStore from '../store/authStore';
import { formatINR, formatINRFull, formatPercent } from '../utils/formatters';

// Demo data
const DEMO_NET_WORTH_TREND = [
  { month: 'Apr', value: 850000 }, { month: 'May', value: 920000 },
  { month: 'Jun', value: 880000 }, { month: 'Jul', value: 1050000 },
  { month: 'Aug', value: 1120000 }, { month: 'Sep', value: 1080000 },
  { month: 'Oct', value: 1250000 }, { month: 'Nov', value: 1380000 },
  { month: 'Dec', value: 1420000 }, { month: 'Jan', value: 1550000 },
  { month: 'Feb', value: 1480000 }, { month: 'Mar', value: 1680000 },
];

const DEMO_ALLOCATION = [
  { name: 'Equity', value: 450000, color: '#6366f1' },
  { name: 'Mutual Funds', value: 380000, color: '#8b5cf6' },
  { name: 'Real Estate', value: 350000, color: '#10b981' },
  { name: 'Gold', value: 180000, color: '#f59e0b' },
  { name: 'EPF/PPF', value: 200000, color: '#06b6d4' },
  { name: 'FD', value: 120000, color: '#ec4899' },
];

const DEMO_INCOME_EXPENSE = [
  { month: 'Oct', income: 120000, expenses: 75000 },
  { month: 'Nov', income: 120000, expenses: 82000 },
  { month: 'Dec', income: 135000, expenses: 90000 },
  { month: 'Jan', income: 120000, expenses: 70000 },
  { month: 'Feb', income: 120000, expenses: 78000 },
  { month: 'Mar', income: 125000, expenses: 72000 },
];

const DEMO_GOALS = [
  { name: 'Emergency Fund', target: 600000, current: 420000 },
  { name: 'House Down Payment', target: 2000000, current: 680000 },
  { name: 'Retirement Corpus', target: 50000000, current: 1200000 },
  { name: 'Car Fund', target: 800000, current: 350000 },
];

const DEMO_ESSENTIALS = [
  { name: 'Term Insurance', status: 'good', detail: '₹1Cr cover' },
  { name: 'Health Insurance', status: 'good', detail: '₹10L floater' },
  { name: 'Emergency Fund', status: 'review', detail: '4.2x expenses (need 6x)' },
  { name: '80C Investments', status: 'review', detail: '₹1.1L of ₹1.5L' },
];

export default function Dashboard() {
  const { profile, userType } = useAuthStore();
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    setTimeout(() => setAnimateIn(true), 100);
  }, []);

  const totalAssets = 1680000;
  const totalLiabilities = 320000;
  const netWorth = totalAssets - totalLiabilities;
  const savingsRate = 38.5;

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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
            Welcome back, {profile?.name || 'User'} 👋
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Here's your financial overview as of today
          </p>
        </div>
        <Button variant="outline" size="sm">
          <Sparkles className="w-4 h-4" /> Take Snapshot
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <StatCard
          title="Net Worth"
          value={formatINR(netWorth)}
          change={12.5}
          changeLabel="vs last month"
          icon={IndianRupee}
          gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
          className="animate-fade-in"
        />
        <StatCard
          title="Total Assets"
          value={formatINR(totalAssets)}
          change={8.3}
          changeLabel="this quarter"
          icon={Wallet}
          className="animate-fade-in"
        />
        <StatCard
          title="Total Liabilities"
          value={formatINR(totalLiabilities)}
          change={-2.1}
          changeLabel="this quarter"
          icon={CreditCard}
          className="animate-fade-in"
        />
        <StatCard
          title="Savings Rate"
          value={formatPercent(savingsRate)}
          change={3.2}
          changeLabel="vs last month"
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
            <Badge>Last 12 Months</Badge>
          </CardHeader>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={DEMO_NET_WORTH_TREND}>
                <defs>
                  <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} />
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
                  data={DEMO_ALLOCATION} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                  paddingAngle={3} dataKey="value"
                >
                  {DEMO_ALLOCATION.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatINRFull(value)} />
              </RePieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {DEMO_ALLOCATION.map((item) => (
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
            <CardTitle>Income vs Expenses</CardTitle>
            <Badge variant="success">+{formatPercent(savingsRate)} saved</Badge>
          </CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEMO_INCOME_EXPENSE} barGap={4}>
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
            <Button variant="ghost" size="sm">View All</Button>
          </CardHeader>
          <div className="space-y-5">
            {DEMO_GOALS.map((goal) => {
              const progress = (goal.current / goal.target) * 100;
              return (
                <div key={goal.name}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{goal.icon}</span>
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{goal.name}</span>
                    </div>
                    <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                      {formatINR(goal.current)} / {formatINR(goal.target)}
                    </span>
                  </div>
                  <ProgressBar
                    value={goal.current} max={goal.target} showPercent={false} size="sm"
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
          <Badge variant="warning">2 items need attention</Badge>
        </CardHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {DEMO_ESSENTIALS.map((item) => (
            <div key={item.name} className="p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{item.name}</span>
                <StatusBadge status={item.status} />
              </div>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.detail}</p>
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
              <CardTitle>📊 Monthly Cash Flow</CardTitle>
            </CardHeader>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Income</span>
                <span className="font-semibold text-emerald-500">{formatINRFull(125000)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>EMI</span>
                <span className="font-semibold text-red-500">-{formatINRFull(25000)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Expenses</span>
                <span className="font-semibold text-red-500">-{formatINRFull(47000)}</span>
              </div>
              <hr style={{ borderColor: 'var(--border-color)' }} />
              <div className="flex justify-between text-sm font-bold">
                <span style={{ color: 'var(--text-primary)' }}>Surplus</span>
                <span className="text-emerald-500">{formatINRFull(53000)}</span>
              </div>
            </div>
          </Card>
        </div>
      )}

      {userType === 'student' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="animate-fade-in" hover={false}>
            <CardHeader>
              <CardTitle>🎓 Savings Challenge</CardTitle>
            </CardHeader>
            <div className="text-center py-4">
              <p className="text-3xl font-bold gradient-text mb-2">₹42,000</p>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>towards your first ₹1L!</p>
              <ProgressBar value={42000} max={100000} color="primary" />
            </div>
          </Card>
          <Card className="animate-fade-in gradient-primary text-white" hover={false}>
            <h3 className="text-lg font-bold mb-2">💡 Start Investing</h3>
            <p className="text-sm text-white/80 mb-4">
              Begin with just ₹500/month SIP in a mutual fund. Small steps lead to big wealth!
            </p>
            <Button variant="secondary" size="sm" className="bg-white/20 text-white border-white/30">
              Learn More
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
}
