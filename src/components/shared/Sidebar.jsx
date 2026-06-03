import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Wallet, CreditCard, ArrowLeftRight,
  Target, Shield, Camera, Plus
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './Button';
import { Modal } from './Modal';
import { TransactionForm } from './TransactionForm';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/assets', label: 'Assets', icon: Wallet },
  { path: '/liabilities', label: 'Liabilities', icon: CreditCard },
  { path: '/cashflow', label: 'Cash Flow', icon: ArrowLeftRight },
  { path: '/goals', label: 'Goals', icon: Target },
  { path: '/essentials', label: 'Essentials', icon: Shield },
  { path: '/snapshots', label: 'Snapshots', icon: Camera },
];

export function Sidebar({ collapsed, onToggle }) {
  const [showTransactionModal, setShowTransactionModal] = useState(false);

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300',
        collapsed ? 'w-[72px]' : 'w-[220px]'
      )}
      style={{
        background: 'var(--sidebar-bg)',
        borderRight: '1px solid var(--border-color)',
      }}
    >
      {/* Header - RupeeRadar Branding */}
      <div className="flex items-center gap-3 px-5 h-20" style={{ borderBottom: '1px solid var(--border-color)' }}>
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #d4a019, #b8860b)' }}
        >
          <span className="text-black font-bold text-sm">₹</span>
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>RupeeRadar</p>
            <p style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-tertiary)' }}>
              Private Banking
            </p>
          </div>
        )}
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn('sidebar-link', isActive && 'active', collapsed && 'justify-center px-0')
            }
            title={collapsed ? item.label : undefined}
          >
            <item.icon className="w-[18px] h-[18px] flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* New Transaction Button */}
      {!collapsed && (
        <div className="px-4 py-5" style={{ borderTop: '1px solid var(--border-color)' }}>
          <Button 
            className="w-full justify-center" 
            size="md"
            onClick={() => setShowTransactionModal(true)}
          >
            <Plus className="w-4 h-4" />
            New Transaction
          </Button>
        </div>
      )}

      {/* Transaction Modal */}
      <Modal isOpen={showTransactionModal} onClose={() => setShowTransactionModal(false)} title="New Transaction">
        <TransactionForm onClose={() => setShowTransactionModal(false)} />
      </Modal>
    </aside>
  );
}
