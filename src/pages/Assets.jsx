import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, Filter, TrendingUp, IndianRupee, Trash2, Edit2 } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Input, Select, Textarea } from '../components/shared/Input';
import { Modal } from '../components/shared/Modal';
import { StatCard } from '../components/shared/StatCard';
import useAuthStore from '../store/authStore';
import useAssetStore from '../store/assetStore';
import { formatINR, formatINRFull } from '../utils/formatters';

const ASSET_CATEGORIES = ['Equity', 'Mutual Funds', 'Building', 'Land', 'Gold', 'EPF/PPF', 'FD', 'Cash', 'Crypto', 'Other'];
const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#3b82f6', '#14b8a6', '#f43f5e', '#84cc16'];

export default function Assets() {
  const { profile } = useAuthStore();
  const { assets, filter, searchQuery, setFilter, setSearchQuery, getFilteredAssets, getTotalValue, getCategoryTotals, addAsset, updateAsset, deleteAsset } = useAssetStore();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  const totalValue = getTotalValue();
  const filteredAssets = getFilteredAssets();
  
  const categoryTotals = useMemo(() => {
    return getCategoryTotals().map((cat, i) => ({
      ...cat,
      color: COLORS[i % COLORS.length]
    }));
  }, [assets]);

  const openAdd = () => {
    setEditingAsset(null);
    reset({ category: 'Equity' });
    setShowAddModal(true);
  };

  const openEdit = (asset) => {
    setEditingAsset(asset);
    reset({
      name: asset.name,
      category: asset.category,
      purchase_price: asset.purchase_price,
      current_value: asset.current_value,
      notes: asset.notes
    });
    setShowAddModal(true);
  };

  const onSubmit = async (data) => {
    if (!profile?.id) return;
    
    const assetData = {
      profile_id: profile.id,
      name: data.name,
      category: data.category,
      purchase_price: Number(data.purchase_price),
      current_value: Number(data.current_value),
      notes: data.notes
    };

    if (editingAsset) {
      await updateAsset(editingAsset.id, assetData);
    } else {
      await addAsset(assetData);
    }
    
    setShowAddModal(false);
    reset();
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this asset?')) {
      await deleteAsset(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Assets Portfolio</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Track and manage your wealth accumulation
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Add Asset
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          title="Total Portfolio Value"
          value={formatINRFull(totalValue)}
          icon={IndianRupee}
          gradient="linear-gradient(135deg, #10b981, #059669)"
          className="md:col-span-1"
        />
        
        <Card className="md:col-span-2 flex items-center p-6">
          <div className="w-full grid grid-cols-2 gap-4">
             <div>
                <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Top Category</p>
                <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
                   {categoryTotals[0]?.name || 'N/A'}
                </p>
                <p className="text-sm text-emerald-500 mt-1">{categoryTotals[0] ? formatINR(categoryTotals[0].value) : ''}</p>
             </div>
             <div>
                <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>Asset Count</p>
                <p className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{assets.length}</p>
             </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Asset Allocation</CardTitle>
          </CardHeader>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryTotals.length ? categoryTotals : [{name: 'No Data', value: 1, color: '#ccc'}]}
                  cx="50%" cy="50%" innerRadius={60} outerRadius={80}
                  paddingAngle={5} dataKey="value"
                >
                  {(categoryTotals.length ? categoryTotals : [{name: 'No Data', value: 1, color: '#ccc'}]).map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => name === 'No Data' ? 'N/A' : formatINRFull(value)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4 max-h-48 overflow-y-auto pr-2">
            {categoryTotals.map((cat) => (
              <div key={cat.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: cat.color }} />
                  <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{cat.name}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{formatINR(cat.value)}</p>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {((cat.value / (totalValue || 1)) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <div className="p-6 border-b flex flex-col sm:flex-row gap-4 justify-between" style={{ borderColor: 'var(--border-color)' }}>
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
              <input
                type="text"
                placeholder="Search assets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl text-sm transition-all focus:outline-none"
                style={{
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-color)',
                }}
              />
            </div>
            <div className="flex gap-2">
              <Select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'All Categories' },
                  ...ASSET_CATEGORIES.map(c => ({ value: c, label: c }))
                ]}
                className="w-40"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase bg-[var(--bg-secondary)]" style={{ color: 'var(--text-secondary)' }}>
                <tr>
                  <th className="px-6 py-4 rounded-tl-xl font-semibold tracking-wider">Asset Name</th>
                  <th className="px-6 py-4 font-semibold tracking-wider">Category</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-right">Purchase Price</th>
                  <th className="px-6 py-4 font-semibold tracking-wider text-right">Current Value</th>
                  <th className="px-6 py-4 rounded-tr-xl font-semibold tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssets.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-[var(--text-secondary)]">
                      No assets found. Add your first asset to track your wealth.
                    </td>
                  </tr>
                ) : (
                  filteredAssets.map((asset) => {
                    const returnPct = asset.purchase_price > 0 
                      ? ((asset.current_value - asset.purchase_price) / asset.purchase_price) * 100 
                      : 0;
                    return (
                      <tr key={asset.id} className="border-b transition-colors hover:bg-[var(--bg-secondary)]" style={{ borderColor: 'var(--border-color)' }}>
                        <td className="px-6 py-4 font-medium" style={{ color: 'var(--text-primary)' }}>
                          {asset.name}
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-medium"
                            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                            {asset.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-medium" style={{ color: 'var(--text-secondary)' }}>
                          {formatINRFull(asset.purchase_price)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="font-bold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(asset.current_value)}</div>
                          {returnPct !== 0 && (
                            <div className={`text-xs flex justify-end items-center mt-1 ${returnPct > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                              <TrendingUp className={`w-3 h-3 mr-1 ${returnPct < 0 && 'rotate-180'}`} />
                              {Math.abs(returnPct).toFixed(1)}%
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                           <div className="flex justify-end gap-2">
                              <button onClick={() => openEdit(asset)} className="p-1.5 rounded-md hover:bg-white/10 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
                                 <Edit2 className="w-4 h-4" />
                              </button>
                              <button onClick={() => handleDelete(asset.id)} className="p-1.5 rounded-md hover:bg-red-500/10 text-red-500 transition-colors">
                                 <Trash2 className="w-4 h-4" />
                              </button>
                           </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={editingAsset ? "Edit Asset" : "Add New Asset"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Asset Name"
            placeholder="e.g., HDFC Nifty 50 Index Fund"
            {...register('name', { required: true })}
          />
          <Select
            label="Category"
            {...register('category')}
            options={ASSET_CATEGORIES.map(c => ({ value: c, label: c }))}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Purchase Price (₹)"
              type="number"
              min="0"
              placeholder="0"
              {...register('purchase_price', { required: true, min: 0 })}
            />
            <Input
              label="Current Value (₹)"
              type="number"
              min="0"
              placeholder="0"
              {...register('current_value', { required: true, min: 0 })}
            />
          </div>
          <Textarea
             label="Notes (Optional)"
             placeholder="Any details..."
             {...register('notes')}
          />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" type="button" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit">{editingAsset ? 'Save Changes' : 'Add Asset'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
