import { Card } from '../components/shared/Card';
import { Badge } from '../components/shared/Badge';

const MILESTONES = [
  { name: 'First Asset Added', description: 'You added your first asset', achieved: true, date: '2024-01-15' },
  { name: 'Net Worth ₹1L', description: 'Net worth crossed ₹1,00,000', achieved: true, date: '2024-06-20' },
  { name: 'Net Worth ₹5L', description: 'Net worth crossed ₹5,00,000', achieved: true, date: '2025-03-10' },
  { name: 'Net Worth ₹10L', description: 'Net worth crossed ₹10,00,000', achieved: true, date: '2025-09-15' },
  { name: 'Net Worth ₹1Cr', description: 'Net worth crossed ₹1,00,00,000', achieved: false },
  { name: '30-Day Streak', description: '30 consecutive days of expense logging', achieved: true, date: '2025-04-30' },
  { name: 'All Essentials Covered', description: 'All financial essentials are in place', achieved: false },
  { name: 'Goal Achiever', description: 'Completed your first financial goal', achieved: false },
  { name: 'Diversified Portfolio', description: 'Assets across 5+ categories', achieved: true, date: '2025-07-01' },
  { name: 'Tax Saver', description: 'Maxed out 80C deductions', achieved: false },
  { name: 'Debt Free', description: 'Zero outstanding liabilities', achieved: false },
  { name: 'Snapshot Regular', description: 'Took 6+ monthly snapshots', achieved: false },
];

export default function Milestones() {
  const achieved = MILESTONES.filter((m) => m.achieved).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Milestones & Badges</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {achieved} of {MILESTONES.length} badges unlocked
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 stagger-children">
        {MILESTONES.map((milestone) => (
          <Card
            key={milestone.name}
            className={`p-5 text-center animate-fade-in ${!milestone.achieved ? 'opacity-50' : ''}`}
          >
            <div className={`w-12 h-12 rounded-full mx-auto mb-3 flex items-center justify-center text-sm font-bold ${milestone.achieved ? 'gradient-primary text-white' : ''}`}
              style={!milestone.achieved ? { background: 'var(--bg-tertiary)', color: 'var(--text-tertiary)' } : {}}>
              {milestone.name.charAt(0)}
            </div>
            <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
              {milestone.name}
            </h3>
            <p className="text-xs mb-2" style={{ color: 'var(--text-tertiary)' }}>
              {milestone.description}
            </p>
            {milestone.achieved ? (
              <Badge variant="success">Unlocked</Badge>
            ) : (
              <Badge variant="default">Locked</Badge>
            )}
            {milestone.date && (
              <p className="text-xs mt-2" style={{ color: 'var(--text-tertiary)' }}>
                {new Date(milestone.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
