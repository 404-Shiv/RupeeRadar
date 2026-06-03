import { useState } from 'react';
import { User, Download, Upload, Bell, Shield, Palette, Database, Users, LogOut } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Input, Select } from '../components/shared/Input';
import { Badge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';
import useAuthStore from '../store/authStore';
import { exportAsJSON, exportAsCSV } from '../utils/csvParser';
import { useForm } from 'react-hook-form';
import { useEffect } from 'react';

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'profiles', label: 'Multi-Profile', icon: Users },
  { id: 'data', label: 'Data', icon: Database },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
];

const DEMO_PROFILES = [
  { id: '1', name: 'Self', type: 'self', role: 'Owner' },

];

export default function Settings() {
  const [activeTab, setActiveTab] = useState('profile');
  const [showAddProfile, setShowAddProfile] = useState(false);
  const { profile, updateProfile } = useAuthStore();
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (profile) {
      reset(profile);
    }
  }, [profile, reset]);

  const onProfileSubmit = async (data) => {
    try {
      await updateProfile({
        ...data,
        monthly_income: Number(data.monthly_income) || 0
      });
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Error updating profile: ' + err.message);
    }
  };

  const handleExportJSON = () => {
    exportAsJSON({ profile, exportDate: new Date().toISOString() }, 'rupeeradar-export');
  };

  const handleExportCSV = () => {
    exportAsCSV([{ name: profile?.name, type: profile?.user_type, email: profile?.email }], 'rupeeradar-profile');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Settings</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Manage your account and preferences</p>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Tab Navigation */}
        <div className="md:w-56 flex-shrink-0">
          <Card className="p-3" hover={false}>
            <div className="space-y-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? 'gradient-primary text-white' : ''
                    }`}
                  style={activeTab !== tab.id ? { color: 'var(--text-secondary)' } : undefined}
                >
                  <tab.icon className="w-4 h-4" /> {tab.label}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Tab Content */}
        <div className="flex-1">
          {activeTab === 'profile' && (
            <Card className="p-6" hover={false}>
              <CardTitle>Profile Information</CardTitle>
              <div className="mt-6">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white text-2xl font-bold">
                    {profile?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg" style={{ color: 'var(--text-primary)' }}>{profile?.name || 'Demo User'}</h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{profile?.email || 'demo@rupeeradar.app'}</p>
                    <Badge variant="default">{profile?.user_type || 'professional'}</Badge>
                  </div>
                </div>
                <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-5">
                  <Input label="Name" {...register('name')} />
                  <Input label="Email" type="email" {...register('email')} disabled />
                  <Select label="User Type" {...register('user_type')}
                    options={[
                      { value: 'student', label: '🎓 Student' },
                      { value: 'professional', label: '💼 Professional' },
                      { value: 'adult', label: '👨‍👩‍👧 Family' },
                      { value: 'senior', label: '🧓 Senior Citizen' },
                    ]} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Phone Number" {...register('phone')} placeholder="+91 XXXXX XXXXX" />
                    <Input label="Date of Birth" type="date" {...register('dob')} />
                  </div>
                  <Input label="Monthly Income (₹)" type="number" {...register('monthly_income')} placeholder="150000" />
                  <Button type="submit">Save Changes</Button>
                </form>
              </div>
            </Card>
          )}

          {activeTab === 'profiles' && (
            <Card className="p-6" hover={false}>
              <CardHeader>
                <CardTitle>Multi-Profile Management</CardTitle>
                <Button size="sm" onClick={() => setShowAddProfile(true)}>
                  <Users className="w-4 h-4" /> Add Profile
                </Button>
              </CardHeader>
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                Manage family profiles and view consolidated net worth
              </p>
              <div className="space-y-3">
                {DEMO_PROFILES.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-4 rounded-xl"
                    style={{ background: 'var(--bg-tertiary)' }}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold">
                        {p.name[0]}
                      </div>
                      <div>
                        <p className="font-medium" style={{ color: 'var(--text-primary)' }}>{p.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{p.type}</p>
                      </div>
                    </div>
                    <Badge variant={p.role === 'Owner' ? 'success' : 'info'}>{p.role}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === 'data' && (
            <Card className="p-6" hover={false}>
              <CardTitle>Data Management</CardTitle>
              <div className="mt-6 space-y-4">
                <div className="p-4 rounded-xl flex items-center justify-between"
                  style={{ background: 'var(--bg-tertiary)' }}>
                  <div>
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Export as JSON</p>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Download all your data as JSON</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={handleExportJSON}>
                    <Download className="w-4 h-4" /> Export
                  </Button>
                </div>
                <div className="p-4 rounded-xl flex items-center justify-between"
                  style={{ background: 'var(--bg-tertiary)' }}>
                  <div>
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Export as CSV</p>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Download data as spreadsheet</p>
                  </div>
                  <Button variant="secondary" size="sm" onClick={handleExportCSV}>
                    <Download className="w-4 h-4" /> Export
                  </Button>
                </div>
                <div className="p-4 rounded-xl flex items-center justify-between"
                  style={{ background: 'var(--bg-tertiary)' }}>
                  <div>
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>Import Data</p>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Import from CSV (Zerodha/Groww)</p>
                  </div>
                  <Button variant="secondary" size="sm">
                    <Upload className="w-4 h-4" /> Import
                  </Button>
                </div>
                <hr style={{ borderColor: 'var(--border-color)' }} />
                <div className="p-4 rounded-xl flex items-center justify-between bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800">
                  <div>
                    <p className="font-medium text-red-600">Delete All Data</p>
                    <p className="text-sm text-red-500/70">This action cannot be undone</p>
                  </div>
                  <Button variant="danger" size="sm">Delete</Button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card className="p-6" hover={false}>
              <CardTitle>Notification Preferences</CardTitle>
              <div className="mt-6 space-y-4">
                {[
                  { name: 'SIP Due Reminders', desc: 'Get notified before SIP due dates', enabled: true },
                  { name: 'FD Maturity Alerts', desc: 'Alert when FD is about to mature', enabled: true },
                  { name: 'EMI Due Alerts', desc: 'Reminder before EMI due date', enabled: true },
                  { name: 'Goal Deadline', desc: 'Notify when a goal deadline approaches', enabled: false },
                  { name: 'Quarterly Review', desc: 'Remind to review net worth quarterly', enabled: true },
                  { name: 'Weekly Expense Nudge', desc: 'Reminder to log weekly expenses', enabled: false },
                ].map((item) => (
                  <div key={item.name} className="flex items-center justify-between p-4 rounded-xl"
                    style={{ background: 'var(--bg-tertiary)' }}>
                    <div>
                      <p className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>{item.name}</p>
                      <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked={item.enabled} />
                      <div className="w-11 h-6 bg-gray-300 peer-focus:ring-2 peer-focus:ring-primary-500/50 rounded-full peer dark:bg-gray-600 peer-checked:bg-primary-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                    </label>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === 'appearance' && (
            <Card className="p-6" hover={false}>
              <CardTitle>Appearance</CardTitle>
              <div className="mt-6 space-y-4">
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Toggle dark/light mode using the moon/sun icon in the top navigation bar.
                </p>
                <div className="p-4 rounded-xl" style={{ background: 'var(--bg-tertiary)' }}>
                  <p className="font-medium text-sm mb-1" style={{ color: 'var(--text-primary)' }}>Theme</p>
                  <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    Your theme preference is saved in your browser and persists across sessions.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Modal isOpen={showAddProfile} onClose={() => setShowAddProfile(false)} title="Add Profile">
        <div className="space-y-4">
          <Input label="Profile Name" />
          <Select label="Type" options={[
            { value: 'spouse', label: 'Spouse' },
            { value: 'parent', label: 'Parent' },
            { value: 'child', label: 'Child' },
            { value: 'business', label: 'Business' },
          ]} placeholder="Select type" />
          <Select label="Role" options={[
            { value: 'editor', label: 'Editor' },
            { value: 'viewer', label: 'Viewer' },
          ]} placeholder="Select role" />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setShowAddProfile(false)}>Cancel</Button>
            <Button onClick={() => setShowAddProfile(false)}>Add Profile</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
