import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Wallet, CreditCard, TrendingUp, TrendingDown,
  Target, Shield, Camera, Calculator, FileText, Trophy,
  Settings, ChevronLeft, ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/assets', label: 'Assets', icon: Wallet },
  { path: '/liabilities', label: 'Liabilities', icon: CreditCard },
  { path: '/income', label: 'Income', icon: TrendingUp },
  { path: '/expenses', label: 'Expenses', icon: TrendingDown },
  { path: '/goals', label: 'Goals', icon: Target },
  { path: '/essentials', label: 'Essentials', icon: Shield },
  { path: '/snapshots', label: 'Snapshots', icon: Camera },
  { path: '/calculators', label: 'Calculators', icon: Calculator },
  { path: '/reports', label: 'Reports', icon: FileText },
  { path: '/milestones', label: 'Milestones', icon: Trophy },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ collapsed, onToggle }) {
  const location = useLocation();

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300 border-r',
        collapsed ? 'w-[72px]' : 'w-[260px]'
      )}
      style={{
        background: 'var(--sidebar-bg)',
        borderColor: 'var(--border-color)',
      }}
    >
      {/* Header */}
      <div className="flex items-center px-5 h-16 border-b" style={{ borderColor: 'var(--border-color)' }}>
        <span className="text-lg font-bold gradient-text">{!collapsed ? 'RupeeRadar' : '₹'}</span>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn('sidebar-link', isActive && 'active', collapsed && 'justify-center px-0')
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <div className="px-3 py-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
        <button
          onClick={onToggle}
          className="sidebar-link w-full justify-center"
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          {!collapsed && <span>Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
