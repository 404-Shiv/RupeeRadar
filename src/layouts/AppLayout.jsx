import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/shared/Sidebar';
import { Topbar } from '../components/shared/Topbar';
import useAuthStore from '../store/authStore';

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, profile } = useAuthStore();

  const displayEmail = user?.email || profile?.email || '';

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div
        className="flex-1 flex flex-col transition-all duration-300"
        style={{ marginLeft: collapsed ? '72px' : '220px' }}
      >
        <Topbar />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>

        {/* Sovereign Footer */}
        <footer className="sovereign-footer">
          <p className="auth-badge">Authenticated Session — {displayEmail}</p>
          <div className="footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Security Audit</a>
            <a href="#">Terms of Service</a>
          </div>
        </footer>
      </div>
    </div>
  );
}
