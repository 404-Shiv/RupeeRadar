import { cn } from '../../lib/utils';

export function ProgressBar({ value = 0, max = 100, label, showPercent = true, size = 'md', color = 'primary', className }) {
  const percent = Math.min((value / max) * 100, 100);

  const sizeClasses = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const colorClasses = {
    primary: 'from-primary-500 to-primary-600',
    emerald: 'from-emerald-500 to-emerald-600',
    amber: 'from-amber-500 to-amber-600',
    red: 'from-red-500 to-red-600',
    blue: 'from-blue-500 to-blue-600',
  };

  return (
    <div className={cn('w-full', className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{label}</span>}
          {showPercent && <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{percent.toFixed(0)}%</span>}
        </div>
      )}
      <div className={cn('w-full rounded-full overflow-hidden', sizeClasses[size])}
        style={{ background: 'var(--bg-tertiary)' }}>
        <div
          className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-700 ease-out', colorClasses[color])}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
