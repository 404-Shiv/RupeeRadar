import { useState } from 'react';
import { Plus, Target, Trash2, Zap } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge, StatusBadge } from '../components/shared/Badge';
import { ProgressBar } from '../components/shared/ProgressBar';
import { Modal } from '../components/shared/Modal';
import { Input, Select } from '../components/shared/Input';
import { EmptyState } from '../components/shared/EmptyState';
import { formatINRFull } from '../utils/formatters';
import useAuthStore from '../store/authStore';
import { useForm } from 'react-hook-form';

const GOAL_PRESETS = {
  student: [
    { name: 'First ₹1L Savings', target: 100000 },
    { name: 'Laptop Fund', target: 80000 },
    { name: 'Bike Fund', target: 120000 },
    { name: 'Study Abroad', target: 2000000 },
  ],
  professional: [
    { name: 'Emergency Fund', target: 600000 },
    { name: 'House Down Payment', target: 2000000 },
    { name: 'Car Fund', target: 800000 },
    { name: 'Retirement Corpus', target: 50000000 },
    { name: 'Vacation Fund', target: 200000 },
  ],
  adult: [
    { name: 'Child Education', target: 3000000 },
    { name: 'Second Home', target: 5000000 },
    { name: 'Retirement', target: 50000000 },
    { name: 'Wedding Fund', target: 2000000 },
  ],
  senior: [
    { name: 'Medical Corpus', target: 1000000 },
    { name: 'Grandchild Gift Fund', target: 500000 },
    { name: 'Travel Fund', target: 300000 },
    { name: 'Legacy Fund', target: 5000000 },
  ],
};

const DEMO_GOALS = [
  { id: '1', name: 'Emergency Fund', target_amount: 600000, current: 420000, target_date: '2026-12-31', status: 'on-track' },
  { id: '2', name: 'House Down Payment', target_amount: 2000000, current: 680000, target_date: '2028-06-30', status: 'on-track' },
  { id: '3', name: 'Retirement Corpus', target_amount: 50000000, current: 1200000, target_date: '2055-12-31', status: 'needs-attention' },
  { id: '4', name: 'Car Fund', target_amount: 800000, current: 350000, target_date: '2027-03-31', status: 'behind' },
  { id: '5', name: 'Vacation Fund', target_amount: 200000, current: 185000, target_date: '2026-06-30', status: 'on-track' },
];

export default function Goals() {
  const [showForm, setShowForm] = useState(false);
  const { userType } = useAuthStore();
  const { register, handleSubmit, reset, setValue } = useForm();
  const presets = GOAL_PRESETS[userType] || GOAL_PRESETS.professional;

  const usePreset = (preset) => {
    setValue('name', preset.name);
    setValue('target_amount', preset.target);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Financial Goals</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Track progress towards your financial targets</p>
        </div>
        <Button size="sm" onClick={() => { reset(); setShowForm(true); }}>
          <Plus className="w-4 h-4" /> Add Goal
        </Button>
      </div>

      {/* Quick Presets */}
      <Card hover={false}>
        <CardHeader><CardTitle>Quick Start Goals</CardTitle></CardHeader>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button key={preset.name} onClick={() => usePreset(preset)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all hover:scale-105"
              style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
              <span>{preset.icon}</span> {preset.name}
            </button>
          ))}
        </div>
      </Card>

      {/* Goals Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">
        {DEMO_GOALS.map((goal) => {
          const progress = (goal.current / goal.target_amount) * 100;
          const remaining = goal.target_amount - goal.current;
          const daysLeft = Math.ceil((new Date(goal.target_date) - new Date()) / (1000 * 60 * 60 * 24));
          return (
            <Card key={goal.id} className="p-6 animate-fade-in">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div>
                    <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>{goal.name}</h3>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
                    </p>
                  </div>
                </div>
                <StatusBadge status={goal.status} />
              </div>

              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {formatINRFull(goal.current)} of {formatINRFull(goal.target_amount)}
                  </span>
                </div>
                <ProgressBar
                  value={goal.current} max={goal.target_amount} size="md"
                  color={progress >= 70 ? 'emerald' : progress >= 40 ? 'blue' : 'amber'}
                />
              </div>

              <div className="flex justify-between text-sm pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Remaining</span>
                <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(remaining)}</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Add Goal Modal */}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add Financial Goal">
        <form onSubmit={handleSubmit(() => { setShowForm(false); reset(); })} className="space-y-4">
          <Input label="Goal Name" {...register('name')} placeholder="e.g., House Down Payment" required />
          <Input label="Target Amount (₹)" type="number" {...register('target_amount')} placeholder="2000000" required />
          <Input label="Target Date" type="date" {...register('target_date')} required />
          <div className="p-3 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
            <div className="flex items-center gap-2 text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
              <Zap className="w-4 h-4 text-amber-500" /> Inflation-Adjusted (6% p.a.)
            </div>
            <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
              The target will adjust for inflation automatically
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" type="button" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit">Create Goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
