import { useState, useRef, useEffect } from 'react';
import { Bell, Search, Settings, LogOut } from 'lucide-react';
import { useLocation, NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

const TOP_NAV_ITEMS = [
  { path: '/dashboard', label: 'Overview' },
  { path: '/assets', label: 'Analytics' },
  { path: '/liabilities', label: 'Tax Vault' },
];

export function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, signOut } = useAuthStore();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const userInitial = profile?.name?.[0] || user?.email?.[0] || profile?.email?.[0] || 'U';

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  return (
    <header
      className="sticky top-0 z-30 h-16 flex items-center justify-between px-6"
      style={{
        background: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border-color)',
      }}
    >
      {/* Left: Branding + Nav */}
      <div className="flex items-center gap-8">
        <h1 className="text-lg font-bold gradient-gold-text tracking-wide">
          RupeeRadar
        </h1>
        <nav className="hidden md:flex items-center gap-1">
          {TOP_NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={isActive ? 'tab-active' : 'tab-inactive'}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
          <input
            type="text"
            placeholder="Search wealth..."
            className="pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none w-52"
            style={{
              background: 'var(--input-bg)',
              border: '1px solid var(--input-border)',
              color: 'var(--text-primary)',
            }}
          />
        </div>

        {/* Notifications */}
        <button
          className="relative p-2 rounded-xl transition-all hover:scale-110"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Bell className="w-5 h-5" />
          <span
            className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold"
            style={{ background: 'var(--gold-primary)', color: '#000' }}
          >
            3
          </span>
        </button>

        {/* Settings with Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            className="p-2 rounded-xl transition-all hover:scale-110"
            style={{ color: 'var(--text-secondary)' }}
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <Settings className="w-5 h-5" />
          </button>

          {showDropdown && (
            <div
              className="absolute right-0 top-full mt-2 w-48 rounded-xl shadow-lg py-1 z-50"
              style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
              }}
            >
              <div className="px-4 py-2 border-b" style={{ borderColor: 'var(--border-color)' }}>
                <p className="text-xs font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                  {profile?.name || user?.email || 'User'}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--text-tertiary)' }}>
                  {user?.email || profile?.email || ''}
                </p>
              </div>
              <button
                onClick={() => {
                  setShowDropdown(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-[var(--bg-tertiary)]"
                style={{ color: 'var(--text-primary)' }}
              >
                <Settings className="w-4 h-4" />
                Profile & Settings
              </button>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-sm transition-colors hover:bg-[var(--bg-tertiary)]"
                style={{ color: 'var(--text-secondary)' }}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Avatar */}
        <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #d4a019, #b8860b)',
            border: '2px solid rgba(212, 160, 25, 0.3)',
          }}
        >
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-black font-bold text-sm">{userInitial.toUpperCase()}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
