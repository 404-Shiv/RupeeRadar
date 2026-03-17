import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { StatusBadge } from '../components/shared/Badge';
import { ProgressBar } from '../components/shared/ProgressBar';
import useAuthStore from '../store/authStore';
import { formatINRFull } from '../utils/formatters';

const ESSENTIALS = {
  student: [
    { name: 'Emergency Fund', rule: '>= 3x monthly expenses', status: 'review', detail: '₹30K saved (need ₹45K for 3x)', progress: 67 },
    { name: 'Health Cover', rule: 'Active (parents or own)', status: 'good', detail: 'Covered under parents policy', progress: 100 },
  ],
  professional: [
    { name: 'Term Insurance', rule: '>= 10x annual income', status: 'good', detail: '₹1Cr cover (10x ₹10L income)', progress: 100 },
    { name: 'Health Insurance', rule: '>= ₹5L cover', status: 'good', detail: '₹10L floater active', progress: 100 },
    { name: 'Emergency Fund', rule: '>= 6x monthly expenses', status: 'review', detail: '₹4.2L saved (need ₹5.4L for 6x)', progress: 78 },
    { name: '80C Investments', rule: '>= ₹1.5L/year', status: 'review', detail: '₹1.1L invested (₹40K remaining)', progress: 73 },
  ],
  adult: [
    { name: 'Term Insurance', rule: '>= 15x annual income', status: 'good', detail: '₹2Cr family cover active', progress: 100 },
    { name: 'Health Insurance', rule: '>= ₹10L family floater', status: 'good', detail: '₹15L floater active', progress: 100 },
    { name: 'Emergency Fund', rule: '>= 6x household expenses', status: 'review', detail: '₹5L saved (need ₹7.2L)', progress: 69 },
    { name: 'Child Education Fund', rule: 'Started', status: 'good', detail: 'SSY + Education FD active', progress: 100 },
  ],
  senior: [
    { name: 'Health Insurance', rule: '>= ₹10L senior cover', status: 'review', detail: '₹5L cover (needs upgrade)', progress: 50 },
    { name: 'Emergency Fund', rule: '>= 12x monthly expenses', status: 'good', detail: '₹8L saved (13x expenses)', progress: 100 },
    { name: 'Medical Corpus', rule: 'Dedicated fund exists', status: 'good', detail: '₹3L medical FD', progress: 100 },
    { name: 'Will / Nomination', rule: 'Updated', status: 'not-set', detail: 'Not set up yet', progress: 0 },
  ],
};

export default function Essentials() {
  const { userType } = useAuthStore();
  const essentials = ESSENTIALS[userType] || ESSENTIALS.professional;

  const goodCount = essentials.filter((e) => e.status === 'good').length;
  const totalCount = essentials.length;
  const score = Math.round((goodCount / totalCount) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Financial Essentials</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Check if your financial safety net is in place
        </p>
      </div>

      {/* Overall Score */}
      <Card className="p-8 text-center" hover={false}>
        <div className="inline-flex items-center justify-center w-32 h-32 rounded-full relative mb-4"
          style={{ background: `conic-gradient(${score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'} ${score * 3.6}deg, var(--bg-tertiary) 0deg)` }}>
          <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: 'var(--card-bg)' }}>
            <div>
              <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{score}%</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Score</p>
            </div>
          </div>
        </div>
        <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
          {score >= 80 ? 'Great Job!' : score >= 50 ? 'Almost There!' : 'Needs Attention'}
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {goodCount} of {totalCount} essentials covered
        </p>
      </Card>

      {/* Checklist */}
      <div className="space-y-4">
        {essentials.map((item) => (
          <Card key={item.name} className="p-5" hover={false}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div>
                  <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{item.name}</h3>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>Rule: {item.rule}</p>
                </div>
              </div>
              <StatusBadge status={item.status} />
            </div>
            <ProgressBar value={item.progress} max={100} size="sm"
              color={item.status === 'good' ? 'emerald' : item.status === 'review' ? 'amber' : 'red'} showPercent={false} />
            <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>{item.detail}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
