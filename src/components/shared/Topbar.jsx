import { Bell, Search, User, LogOut } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import useAuthStore from '../../store/authStore';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/assets': 'Assets',
  '/liabilities': 'Liabilities',
  '/income': 'Income',
  '/expenses': 'Expenses',
  '/goals': 'Goals',
  '/essentials': 'Financial Essentials',
  '/snapshots': 'Net Worth Snapshots',
  '/calculators': 'Calculators',
  '/reports': 'Reports',
  '/milestones': 'Milestones & Badges',
  '/settings': 'Settings',
};

export function Topbar() {
  const { profile, signOut } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef(null);

  const pageTitle = PAGE_TITLES[location.pathname] || 'RupeeRadar';

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setShowMenu(false);
      }
    }
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showMenu]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const userTypeEmoji = {
    student: '🎓',
    professional: '💼',
    adult: '👨‍👩‍👧',
    senior: '🧓',
  };

  return (
    <header
      className="sticky top-0 z-30 h-16 flex items-center justify-between px-6 border-b backdrop-blur-lg"
      style={{
        background: 'var(--glass-bg)',
        borderColor: 'var(--border-color)',
      }}
    >
      {/* Left: Page Title */}
      <div className="flex items-center gap-4 flex-1">
        <h2 className="text-lg font-semibold hidden sm:block" style={{ color: 'var(--text-primary)' }}>
          {pageTitle}
        </h2>

        {/* Search Bar */}
        <div className="flex-1 max-w-md ml-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
              style={{ color: 'var(--text-tertiary)' }} />
            <input
              type="text"
              placeholder="Search assets, goals..."
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50"
              style={{
                background: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        <ThemeToggle />

        {/* Notifications */}
        <button
          className="relative p-2 rounded-xl transition-all hover:scale-110"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Bell className="w-5 h-5" />
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-danger-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold">
            3
          </span>
        </button>

        {/* Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 p-1.5 rounded-xl transition-all hover:opacity-80"
            style={{ background: 'var(--bg-tertiary)' }}
          >
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white text-sm font-bold">
              {profile?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="hidden md:block text-left pr-2">
              <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {profile?.name || 'User'}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                {userTypeEmoji[profile?.user_type] || ''} {profile?.user_type || 'Profile'}
              </p>
            </div>
          </button>

          {showMenu && (
            <div
              className="absolute right-0 mt-2 w-48 rounded-xl shadow-xl py-2 animate-scale-in border"
              style={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)' }}
            >
              <button
                onClick={() => { navigate('/settings'); setShowMenu(false); }}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm transition-colors hover:opacity-80"
                style={{ color: 'var(--text-secondary)' }}
              >
                <User className="w-4 h-4" /> Profile Settings
              </button>
              <hr style={{ borderColor: 'var(--border-color)' }} />
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-danger-500 transition-colors hover:opacity-80"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
