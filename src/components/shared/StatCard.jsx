import { cn } from '../../lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export function StatCard({ title, value, change, changeLabel, icon: Icon, gradient, className }) {
  const isPositive = change > 0;
  const isNegative = change < 0;

  return (
    <div
      className={cn(
        'glass-card p-5 relative overflow-hidden group',
        gradient && 'text-white',
        className
      )}
      style={gradient ? { background: gradient } : undefined}
    >
      {gradient && (
        <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
      )}
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span
            className={cn('text-sm font-medium', gradient ? 'text-white/80' : '')}
            style={!gradient ? { color: 'var(--text-secondary)' } : undefined}
          >
            {title}
          </span>
          {Icon && (
            <div className={cn(
              'p-2 rounded-xl',
              gradient ? 'bg-white/20' : 'bg-primary-100 dark:bg-primary-900/30'
            )}>
              <Icon className={cn('w-4 h-4', gradient ? 'text-white' : 'text-primary-600')} />
            </div>
          )}
        </div>
        <div className={cn('text-2xl font-bold mb-1', gradient ? 'text-white' : '')}
          style={!gradient ? { color: 'var(--text-primary)' } : undefined}>
          {value}
        </div>
        {change !== undefined && (
          <div className="flex items-center gap-1 text-sm">
            {isPositive && <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />}
            {isNegative && <TrendingDown className="w-3.5 h-3.5 text-red-400" />}
            {!isPositive && !isNegative && <Minus className="w-3.5 h-3.5 text-gray-400" />}
            <span className={cn(
              isPositive ? 'text-emerald-400' : isNegative ? 'text-red-400' : 'text-gray-400'
            )}>
              {isPositive && '+'}{change?.toFixed(1)}%
            </span>
            {changeLabel && (
              <span className={cn(gradient ? 'text-white/60' : '')}
                style={!gradient ? { color: 'var(--text-tertiary)' } : undefined}>
                {changeLabel}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
