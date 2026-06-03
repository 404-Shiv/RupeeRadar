import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-6 py-3 text-base rounded-xl',
  xl: 'px-8 py-4 text-lg rounded-2xl',
};

const variantStyles = {
  primary: {
    background: 'linear-gradient(135deg, #e8a020, #c4880a)',
    color: '#000',
    fontWeight: 700,
    border: 'none',
    boxShadow: '0 4px 16px rgba(232, 160, 32, 0.25)',
  },
  secondary: {
    background: 'var(--card-bg)',
    border: '1px solid var(--border-color)',
    color: 'var(--text-primary)',
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: 'none',
  },
  danger: {
    background: '#ef4444',
    color: '#fff',
    border: 'none',
    boxShadow: '0 4px 12px rgba(239, 68, 68, 0.2)',
  },
  outline: {
    background: 'transparent',
    border: '1.5px solid var(--gold-primary)',
    color: 'var(--gold-primary)',
  },
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  style,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-200',
        'focus:outline-none focus:ring-2 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'active:scale-[0.98]',
        sizes[size],
        className
      )}
      style={{
        ...variantStyles[variant],
        focusRingColor: 'var(--gold-primary)',
        ...style,
      }}
      onMouseEnter={(e) => {
        if (variant === 'primary') {
          e.currentTarget.style.boxShadow = '0 6px 24px rgba(232, 160, 32, 0.4)';
          e.currentTarget.style.transform = 'translateY(-1px)';
        } else if (variant === 'secondary') {
          e.currentTarget.style.borderColor = 'rgba(232, 160, 32, 0.35)';
        } else if (variant === 'ghost') {
          e.currentTarget.style.color = 'var(--text-primary)';
        } else if (variant === 'outline') {
          e.currentTarget.style.background = 'rgba(232, 160, 32, 0.1)';
        }
        props.onMouseEnter?.(e);
      }}
      onMouseLeave={(e) => {
        if (variant === 'primary') {
          e.currentTarget.style.boxShadow = '0 4px 16px rgba(232, 160, 32, 0.25)';
          e.currentTarget.style.transform = '';
        } else if (variant === 'secondary') {
          e.currentTarget.style.borderColor = 'var(--border-color)';
        } else if (variant === 'ghost') {
          e.currentTarget.style.color = 'var(--text-secondary)';
        } else if (variant === 'outline') {
          e.currentTarget.style.background = 'transparent';
        }
        props.onMouseLeave?.(e);
      }}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
      {children}
    </button>
  );
}
