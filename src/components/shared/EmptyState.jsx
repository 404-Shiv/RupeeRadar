import { cn } from '../../lib/utils';
import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-6 text-center', className)}>
      <div className="p-4 rounded-2xl mb-4" style={{ background: 'var(--bg-tertiary)' }}>
        <Icon className="w-10 h-10 text-primary-500" />
      </div>
      <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
        {title || 'Nothing here yet'}
      </h3>
      {description && (
        <p className="text-sm max-w-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
