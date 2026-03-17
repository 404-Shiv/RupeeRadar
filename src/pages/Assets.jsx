import { useState } from 'react';
import { Plus, Search, Filter, Grid, List, Upload, TrendingUp, TrendingDown, Edit2, Trash2, X } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';
import { Input, Select, Textarea } from '../components/shared/Input';
import { EmptyState } from '../components/shared/EmptyState';
import { formatINRFull, formatDate, getGainLossColor } from '../utils/formatters';
import useAssetStore from '../store/assetStore';
import useAuthStore from '../store/authStore';
import { useForm } from 'react-hook-form';

const ASSET_CATEGORIES = [
  'Equity', 'Mutual Funds', 'Real Estate', 'Gold & Silver', 'EPF', 'PPF', 'NPS', 'SSY',
  'Fixed Deposits', 'Recurring Deposits', 'Crypto', 'US Stocks', 'Bonds', 'ULIPs',
  'NSC/KVP', 'SCSS', 'Pension/Annuity', 'Savings Account', 'Vehicles', 'Other',
];



// Demo assets for showcasing
const DEMO_ASSETS = [
  { id: '1', name: 'Reliance Industries', category: 'Equity', quantity: 50, purchase_price: 2400, current_value: 147500, currency: 'INR', purchase_date: '2024-03-15', notes: 'NSE' },
  { id: '2', name: 'HDFC Mid-Cap SIP', category: 'Mutual Funds', quantity: 245.5, purchase_price: 950, current_value: 286000, currency: 'INR', purchase_date: '2023-01-10', notes: 'Monthly SIP ₹5000' },
  { id: '3', name: '2BHK Flat, Pune', category: 'Real Estate', quantity: 1, purchase_price: 4500000, current_value: 5800000, currency: 'INR', purchase_date: '2022-06-01', notes: 'Self-occupied' },
  { id: '4', name: 'Sovereign Gold Bond 2024', category: 'Gold & Silver', quantity: 10, purchase_price: 5500, current_value: 62000, currency: 'INR', purchase_date: '2024-08-01' },
  { id: '5', name: 'Employee PF', category: 'EPF', quantity: 1, purchase_price: 0, current_value: 380000, currency: 'INR', purchase_date: '2022-01-01' },
  { id: '6', name: 'SBI FD', category: 'Fixed Deposits', quantity: 1, purchase_price: 200000, current_value: 218000, currency: 'INR', purchase_date: '2024-01-15', notes: '7.1% for 1 year' },
  { id: '7', name: 'PPF Account', category: 'PPF', quantity: 1, purchase_price: 0, current_value: 185000, currency: 'INR', purchase_date: '2023-04-01' },
  { id: '8', name: 'Bitcoin', category: 'Crypto', quantity: 0.015, purchase_price: 65000, current_value: 89000, currency: 'USD', purchase_date: '2024-06-01' },
];

export default function Assets() {
  const [showForm, setShowForm] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [filterCategory, setFilterCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingAsset, setEditingAsset] = useState(null);
  const { register, handleSubmit, reset, setValue } = useForm();

  // Use demo assets
  const assets = DEMO_ASSETS;

  const filteredAssets = assets.filter((a) => {
    if (filterCategory !== 'all' && a.category !== filterCategory) return false;
    if (searchQuery && !a.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const totalValue = assets.reduce((sum, a) => sum + (Number(a.current_value) || 0), 0);
  const totalInvested = assets.reduce((sum, a) => sum + (Number(a.purchase_price) * (a.quantity || 1)), 0);

  const onSubmit = (data) => {
    // In production, this would call assetStore.addAsset()
    setShowForm(false);
    reset();
  };

  const openEdit = (asset) => {
    setEditingAsset(asset);
    Object.keys(asset).forEach((key) => setValue(key, asset[key]));
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Assets</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Track all your investments and assets in one place
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm">
            <Upload className="w-4 h-4" /> Import CSV
          </Button>
          <Button size="sm" onClick={() => { setEditingAsset(null); reset(); setShowForm(true); }}>
            <Plus className="w-4 h-4" /> Add Asset
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Value</p>
          <p className="text-2xl font-bold gradient-text">{formatINRFull(totalValue)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Invested</p>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(totalInvested)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>No. of Assets</p>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{assets.length}</p>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
          <input
            type="text" placeholder="Search assets..."
            value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50"
            style={{ background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)' }}
          />
        </div>
        <select
          value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}
          className="px-3 py-2 rounded-xl text-sm"
          style={{ background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)' }}
        >
          <option value="all">All Categories</option>
          {ASSET_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border-color)' }}>
          <button onClick={() => setViewMode('grid')}
            className={`p-2 ${viewMode === 'grid' ? 'gradient-primary text-white' : ''}`}
            style={viewMode !== 'grid' ? { background: 'var(--input-bg)', color: 'var(--text-secondary)' } : undefined}>
            <Grid className="w-4 h-4" />
          </button>
          <button onClick={() => setViewMode('list')}
            className={`p-2 ${viewMode === 'list' ? 'gradient-primary text-white' : ''}`}
            style={viewMode !== 'list' ? { background: 'var(--input-bg)', color: 'var(--text-secondary)' } : undefined}>
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Assets Grid/List */}
      {filteredAssets.length === 0 ? (
        <EmptyState
          title="No assets found"
          description="Add your first asset to start tracking your wealth"
          action={<Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> Add Asset</Button>}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
          {filteredAssets.map((asset) => {
            const invested = asset.purchase_price * (asset.category === 'Real Estate' || asset.category === 'Fixed Deposits' || asset.category === 'EPF' || asset.category === 'PPF' ? 1 : asset.quantity);
            const gain = asset.current_value - invested;
            const gainPercent = invested > 0 ? (gain / invested) * 100 : 0;
            return (
              <Card key={asset.id} className="p-5 animate-fade-in group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{asset.category.charAt(0)}</span>
                    <div>
                      <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{asset.name}</h3>
                      <Badge variant="default">{asset.category}</Badge>
                    </div>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button onClick={() => openEdit(asset)} className="p-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30">
                      <Edit2 className="w-3.5 h-3.5 text-primary-500" />
                    </button>
                    <button className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30">
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    </button>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-secondary)' }}>Current Value</span>
                    <span className="font-bold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(asset.current_value)}</span>
                  </div>
                  {asset.quantity > 1 && (
                    <div className="flex justify-between text-sm">
                      <span style={{ color: 'var(--text-secondary)' }}>Qty</span>
                      <span style={{ color: 'var(--text-primary)' }}>{asset.quantity}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-secondary)' }}>Gain/Loss</span>
                    <span className={`font-semibold flex items-center gap-1 ${getGainLossColor(gain)}`}>
                      {gain >= 0 ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                      {formatINRFull(Math.abs(gain))} ({gainPercent.toFixed(1)}%)
                    </span>
                  </div>
                </div>
                {asset.notes && (
                  <p className="text-xs mt-2 pt-2 border-t" style={{ color: 'var(--text-tertiary)', borderColor: 'var(--border-color)' }}>
                    {asset.notes}
                  </p>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <Card hover={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                  {['Asset', 'Category', 'Qty', 'Current Value', 'Gain/Loss', 'Date'].map((h) => (
                    <th key={h} className="text-left py-3 px-4 font-medium" style={{ color: 'var(--text-secondary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredAssets.map((asset) => {
                  const invested = asset.purchase_price * (asset.quantity || 1);
                  const gain = asset.current_value - invested;
                  return (
                    <tr key={asset.id} className="hover:opacity-80 transition" style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td className="py-3 px-4 font-medium" style={{ color: 'var(--text-primary)' }}>
                        {asset.name}
                      </td>
                      <td className="py-3 px-4"><Badge>{asset.category}</Badge></td>
                      <td className="py-3 px-4" style={{ color: 'var(--text-primary)' }}>{asset.quantity}</td>
                      <td className="py-3 px-4 font-semibold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(asset.current_value)}</td>
                      <td className={`py-3 px-4 font-semibold ${getGainLossColor(gain)}`}>{gain >= 0 ? '+' : ''}{formatINRFull(gain)}</td>
                      <td className="py-3 px-4" style={{ color: 'var(--text-secondary)' }}>{formatDate(asset.purchase_date)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Add/Edit Asset Modal */}
      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEditingAsset(null); reset(); }}
        title={editingAsset ? 'Edit Asset' : 'Add New Asset'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Asset Name" {...register('name')} placeholder="e.g., Reliance Industries" required />
            <Select label="Category" {...register('category')}
              options={ASSET_CATEGORIES.map((c) => ({ value: c, label: c }))}
              placeholder="Select category" />
            <Input label="Quantity" type="number" step="any" {...register('quantity')} placeholder="50" />
            <Input label="Purchase Price (per unit)" type="number" {...register('purchase_price')} placeholder="2400" />
            <Input label="Current Value (total)" type="number" {...register('current_value')} placeholder="147500" />
            <Select label="Currency" {...register('currency')}
              options={['INR', 'USD', 'EUR', 'GBP', 'SGD'].map((c) => ({ value: c, label: c }))}
              placeholder="Select currency" />
            <Input label="Purchase Date" type="date" {...register('purchase_date')} />
          </div>
          <Textarea label="Notes / Tags" {...register('notes')} placeholder="Optional notes..." />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => { setShowForm(false); reset(); }}>Cancel</Button>
            <Button type="submit">{editingAsset ? 'Update' : 'Add'} Asset</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
