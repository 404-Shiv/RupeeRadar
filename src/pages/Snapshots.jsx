import { useState } from 'react';
import { Camera, Trash2, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { StatCard } from '../components/shared/StatCard';
import { Modal } from '../components/shared/Modal';
import useAuthStore from '../store/authStore';
import useAssetStore from '../store/assetStore';
import useLiabilityStore from '../store/liabilityStore';
import useSnapshotStore from '../store/snapshotStore';
import { formatINR, formatINRFull } from '../utils/formatters';

export default function Snapshots() {
  const { profile } = useAuthStore();
  const { assets, getTotalValue } = useAssetStore();
  const { liabilities, getTotalOutstanding } = useLiabilityStore();
  const { snapshots, saveSnapshot, deleteSnapshot, getGrowth } = useSnapshotStore();
  
  const [showTakeModal, setShowTakeModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const currentAssets = getTotalValue();
  const currentLiabilities = getTotalOutstanding();
  const currentNetWorth = currentAssets - currentLiabilities;

  const sortedSnapshots = [...snapshots].sort((a, b) => new Date(b.date) - new Date(a.date));
  
  const chartData = [...sortedSnapshots].reverse().map(s => ({
    date: new Date(s.date).toLocaleDateString('default', { month: 'short', day: 'numeric' }),
    value: Number(s.net_worth)
  }));

  const handleTakeSnapshot = async () => {
    if (!profile?.id) return;
    setLoading(true);
    try {
      await saveSnapshot(profile.id, currentNetWorth, assets, liabilities);
      setShowTakeModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this historical snapshot?')) {
      await deleteSnapshot(id);
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-card p-3 shadow-xl" style={{ background: 'var(--card-bg)', border: '1px solid var(--border-color)' }}>
          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
          <p className="text-sm font-bold mt-1" style={{ color: '#6366f1' }}>
            {formatINRFull(payload[0].value)}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Net Worth History</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Track your financial progress over time
          </p>
        </div>
        <Button onClick={() => setShowTakeModal(true)}>
          <Camera className="w-4 h-4 mr-2" />
          Take Snapshot Now
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Current Net Worth"
          value={formatINRFull(currentNetWorth)}
          gradient="linear-gradient(135deg, #10b981, #059669)"
        />
        <StatCard
          title="Total Assets"
          value={formatINRFull(currentAssets)}
        />
        <StatCard
          title="Total Liabilities"
          value={formatINRFull(currentLiabilities)}
        />
      </div>

      <Card className="animate-fade-in" hover={false}>
        <CardHeader>
          <CardTitle>Historical Trend</CardTitle>
        </CardHeader>
        <div className="h-72 px-4 pb-4">
          {chartData.length > 0 ? (
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData}>
                 <defs>
                   <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                     <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                 <XAxis dataKey="date" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                 <YAxis tickFormatter={(v) => formatINR(v)} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                 <Tooltip content={<CustomTooltip />} />
                 <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fill="url(#colorValue)" />
               </AreaChart>
             </ResponsiveContainer>
          ) : (
             <div className="flex items-center justify-center h-full">
                <p style={{ color: 'var(--text-secondary)' }}>No historical data yet. Take a snapshot to start tracking.</p>
             </div>
          )}
        </div>
      </Card>

      <Card className="animate-fade-in" hover={false}>
        <CardHeader>
          <CardTitle>Snapshot Log</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-[var(--bg-secondary)]" style={{ color: 'var(--text-secondary)' }}>
              <tr>
                <th className="px-6 py-4 rounded-tl-xl font-semibold">Date</th>
                <th className="px-6 py-4 font-semibold text-right">Net Worth</th>
                <th className="px-6 py-4 font-semibold text-right">Growth</th>
                <th className="px-6 py-4 rounded-tr-xl font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {sortedSnapshots.length === 0 ? (
                <tr>
                  <td colSpan="4" className="px-6 py-8 text-center text-[var(--text-secondary)]">
                    No snapshots recorded yet.
                  </td>
                </tr>
              ) : (
                sortedSnapshots.map((snapshot, index) => {
                  const previous = sortedSnapshots[index + 1];
                  const growth = getGrowth(previous, snapshot);
                  return (
                    <tr key={snapshot.id} className="border-b hover:bg-[var(--bg-secondary)]" style={{ borderColor: 'var(--border-color)' }}>
                      <td className="px-6 py-4 font-medium" style={{ color: 'var(--text-primary)' }}>
                        {new Date(snapshot.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit' })}
                      </td>
                      <td className="px-6 py-4 text-right font-bold" style={{ color: 'var(--text-primary)' }}>
                        {formatINRFull(Number(snapshot.net_worth))}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {previous ? (
                          <div className={`flex items-center justify-end gap-1 ${growth >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                            {growth >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                            {Math.abs(growth).toFixed(2)}%
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-tertiary)' }}>-</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                         <button onClick={() => handleDelete(snapshot.id)} className="p-1.5 rounded hover:bg-red-500/10 text-red-500">
                           <Trash2 className="w-4 h-4" />
                         </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={showTakeModal}
        onClose={() => setShowTakeModal(false)}
        title="Take Financial Snapshot"
      >
        <div className="space-y-4">
           <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              This will lock in your current net worth for historical tracking.
           </p>
           <div className="bg-[var(--bg-secondary)] p-4 rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
              <div className="flex justify-between items-center">
                 <span style={{ color: 'var(--text-secondary)' }}>Net Worth to record:</span>
                 <span className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(currentNetWorth)}</span>
              </div>
           </div>
           <div className="flex justify-end gap-3 mt-6">
              <Button variant="ghost" onClick={() => setShowTakeModal(false)}>Cancel</Button>
              <Button onClick={handleTakeSnapshot} loading={loading}>Save Snapshot</Button>
           </div>
        </div>
      </Modal>
    </div>
  );
}
