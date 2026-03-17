import { cn } from '../../lib/utils';

const badgeVariants = {
  default: 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-300',
  success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300',
  danger: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
  info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
};

export function Badge({ children, variant = 'default', className }) {
  return (
    <span className={cn(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
      badgeVariants[variant],
      className
    )}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const config = {
    good: { label: '✅ Good', variant: 'success' },
    review: { label: '⚠️ Needs Review', variant: 'warning' },
    'not-set': { label: '❌ Not Set Up', variant: 'danger' },
    completed: { label: 'Completed', variant: 'success' },
    'on-track': { label: 'On Track', variant: 'info' },
    'needs-attention': { label: 'Needs Attention', variant: 'warning' },
    behind: { label: 'Behind', variant: 'danger' },
  };

  const { label, variant } = config[status] || config['not-set'];
  return <Badge variant={variant}>{label}</Badge>;
}
