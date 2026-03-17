import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'gradient-primary text-white shadow-lg shadow-primary-500/25 hover:shadow-primary-500/40',
  secondary: 'border hover:opacity-90',
  ghost: 'hover:opacity-80',
  danger: 'bg-danger-500 text-white hover:bg-danger-400 shadow-lg shadow-danger-500/25',
  outline: 'border-2 border-primary-500 text-primary-500 hover:bg-primary-500 hover:text-white',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
  xl: 'px-8 py-4 text-lg rounded-2xl',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'active:scale-[0.98]',
        variants[variant],
        sizes[size],
        className
      )}
      style={
        variant === 'secondary'
          ? { background: 'var(--card-bg)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }
          : variant === 'ghost'
            ? { color: 'var(--text-secondary)' }
            : undefined
      }
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
