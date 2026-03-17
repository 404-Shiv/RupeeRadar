import { useState } from 'react';
import { Camera, ArrowUpRight, ArrowDownRight, Trash2, GitCompareArrows } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge } from '../components/shared/Badge';
import { EmptyState } from '../components/shared/EmptyState';
import { formatINRFull, formatDate, formatPercent } from '../utils/formatters';

const DEMO_SNAPSHOTS = [
  { id: '1', date: '2026-03-01', net_worth: 1360000, totalAssets: 1680000, totalLiabilities: 320000 },
  { id: '2', date: '2026-02-01', net_worth: 1250000, totalAssets: 1550000, totalLiabilities: 300000 },
  { id: '3', date: '2026-01-01', net_worth: 1180000, totalAssets: 1480000, totalLiabilities: 300000 },
  { id: '4', date: '2025-12-01', net_worth: 1050000, totalAssets: 1350000, totalLiabilities: 300000 },
  { id: '5', date: '2025-11-01', net_worth: 980000, totalAssets: 1280000, totalLiabilities: 300000 },
];

export default function Snapshots() {
  const [compare, setCompare] = useState([]);

  const toggleCompare = (id) => {
    setCompare((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : prev.length < 2 ? [...prev, id] : prev
    );
  };

  const snapshot1 = DEMO_SNAPSHOTS.find((s) => s.id === compare[0]);
  const snapshot2 = DEMO_SNAPSHOTS.find((s) => s.id === compare[1]);
  const growth = snapshot1 && snapshot2 ? ((snapshot2.net_worth - snapshot1.net_worth) / Math.abs(snapshot1.net_worth)) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Net Worth Snapshots</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Save and compare your financial state over time</p>
        </div>
        <Button size="sm"><Camera className="w-4 h-4" /> Save Snapshot</Button>
      </div>

      {/* Comparison */}
      {compare.length === 2 && snapshot1 && snapshot2 && (
        <Card className="p-6 gradient-primary text-white" hover={false}>
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <GitCompareArrows className="w-5 h-5" /> Comparison
          </h3>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-white/70 text-sm mb-1">{formatDate(snapshot1.date)}</p>
              <p className="text-2xl font-bold">{formatINRFull(snapshot1.net_worth)}</p>
            </div>
            <div className="flex flex-col items-center justify-center">
              <div className={`flex items-center gap-1 text-2xl font-bold ${growth >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                {growth >= 0 ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownRight className="w-6 h-6" />}
                {formatPercent(Math.abs(growth))}
              </div>
              <p className="text-white/60 text-xs">Growth</p>
            </div>
            <div>
              <p className="text-white/70 text-sm mb-1">{formatDate(snapshot2.date)}</p>
              <p className="text-2xl font-bold">{formatINRFull(snapshot2.net_worth)}</p>
            </div>
          </div>
          <div className="mt-4 text-center">
            <Button variant="secondary" size="sm" className="bg-white/20 text-white border-white/30"
              onClick={() => setCompare([])}>
              Clear Comparison
            </Button>
          </div>
        </Card>
      )}

      {compare.length > 0 && compare.length < 2 && (
        <div className="p-3 rounded-xl text-sm text-center" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
          Select one more snapshot to compare
        </div>
      )}

      {/* Snapshot List */}
      <div className="space-y-3">
        {DEMO_SNAPSHOTS.map((snap, i) => {
          const prev = DEMO_SNAPSHOTS[i + 1];
          const change = prev ? ((snap.net_worth - prev.net_worth) / Math.abs(prev.net_worth)) * 100 : 0;
          const isSelected = compare.includes(snap.id);
          return (
            <Card key={snap.id} className={`p-5 cursor-pointer ${isSelected ? 'ring-2 ring-primary-500' : ''}`}
              onClick={() => toggleCompare(snap.id)}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ background: 'var(--bg-tertiary)' }}>
                    <Camera className="w-5 h-5 text-primary-500" />
                  </div>
                  <div>
                    <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatDate(snap.date)}</p>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      Assets: {formatINRFull(snap.totalAssets)} | Liabilities: {formatINRFull(snap.totalLiabilities)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                    {formatINRFull(snap.net_worth)}
                  </p>
                  {prev && (
                    <p className={`text-sm flex items-center justify-end gap-1 ${change >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {change >= 0 ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                      {formatPercent(Math.abs(change))}
                    </p>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
