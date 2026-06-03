import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Search, CreditCard, Landmark, Home, Car, GraduationCap, Edit2, Trash2 } from 'lucide-react';
import { Card } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Input, Select } from '../components/shared/Input';
import { Modal } from '../components/shared/Modal';
import { StatCard } from '../components/shared/StatCard';
import { ProgressBar } from '../components/shared/ProgressBar';
import useAuthStore from '../store/authStore';
import useLiabilityStore from '../store/liabilityStore';
import { formatINR, formatINRFull } from '../utils/formatters';

const LIABILITY_TYPES = [
  { id: 'home', label: 'Home Loan', icon: Home },
  { id: 'auto', label: 'Auto Loan', icon: Car },
  { id: 'education', label: 'Education Loan', icon: GraduationCap },
  { id: 'personal', label: 'Personal Loan', icon: Landmark },
  { id: 'credit_card', label: 'Credit Card', icon: CreditCard },
];

export default function Liabilities() {
  const { profile } = useAuthStore();
  const { liabilities, getTotalOutstanding, getTotalEMI, addLiability, updateLiability, deleteLiability } = useLiabilityStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { register, handleSubmit, reset } = useForm();

  const totalOutstanding = getTotalOutstanding();
  const totalEMI = getTotalEMI();

  const filteredLiabilities = liabilities.filter(l => 
    l.lender?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    l.type?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAdd = () => {
    setEditingItem(null);
    reset({ type: 'home' });
    setShowAddModal(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    reset({
      type: item.type,
      lender: item.lender,
      principal: item.principal,
      outstanding: item.outstanding,
      emi: item.emi,
      interest_rate: item.interest_rate
    });
    setShowAddModal(true);
  };

  const onSubmit = async (data) => {
    if (!profile?.id) return;
    
    const liabilityData = {
      profile_id: profile.id,
      type: data.type,
      lender: data.lender,
      principal: Number(data.principal),
      outstanding: Number(data.outstanding),
      emi: Number(data.emi),
      interest_rate: Number(data.interest_rate)
    };

    if (editingItem) {
      await updateLiability(editingItem.id, liabilityData);
    } else {
      await addLiability(liabilityData);
    }
    
    setShowAddModal(false);
    reset();
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this liability?')) {
      await deleteLiability(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Liabilities & Debt</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Manage your loans and credit obligations
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Add Liability
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard
          title="Total Outstanding"
          value={formatINRFull(totalOutstanding)}
          icon={CreditCard}
          gradient="linear-gradient(135deg, #ef4444, #b91c1c)"
        />
        <StatCard
          title="Total Monthly EMI"
          value={formatINRFull(totalEMI)}
          icon={Landmark}
        />
      </div>

      <Card className="animate-fade-in" hover={false}>
        <div className="p-6 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search liabilities..."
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
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredLiabilities.length === 0 ? (
            <div className="col-span-1 md:col-span-2 py-8 text-center" style={{ color: 'var(--text-secondary)' }}>
              No liabilities found.
            </div>
          ) : (
            filteredLiabilities.map((item) => {
              const TypeIcon = LIABILITY_TYPES.find(t => t.id === item.type)?.icon || CreditCard;
              const typeLabel = LIABILITY_TYPES.find(t => t.id === item.type)?.label || item.type;
              const progress = item.principal > 0 ? ((item.principal - item.outstanding) / item.principal) * 100 : 0;
              
              return (
                <div key={item.id} className="p-5 rounded-2xl border transition-all hover:shadow-lg"
                     style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-500/10">
                        <TypeIcon className="w-5 h-5 text-red-500" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>{item.lender}</h3>
                        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{typeLabel}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                       <button onClick={() => openEdit(item)} className="p-1.5 rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">
                          <Edit2 className="w-4 h-4" />
                       </button>
                       <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded hover:bg-red-500/10 text-red-500">
                          <Trash2 className="w-4 h-4" />
                       </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-5">
                    <div>
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Outstanding</p>
                      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(item.outstanding)}</p>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Monthly EMI</p>
                      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatINR(item.emi)}</p>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Principal</p>
                      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatINR(item.principal)}</p>
                    </div>
                    <div>
                      <p className="text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>Interest Rate</p>
                      <p className="font-semibold" style={{ color: 'var(--text-primary)' }}>{item.interest_rate}% p.a.</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      <span>Repayment Progress</span>
                      <span>{Math.round(progress)}% Paid</span>
                    </div>
                    <ProgressBar value={item.principal - item.outstanding} max={item.principal} color="emerald" showPercent={false} size="sm" />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={editingItem ? "Edit Liability" : "Add New Liability"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Loan Type"
            {...register('type', { required: true })}
            options={LIABILITY_TYPES.map(t => ({ value: t.id, label: t.label }))}
          />
          <Input
            label="Lender (Bank/Institution)"
            placeholder="e.g., HDFC Bank"
            {...register('lender', { required: true })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Total Principal (₹)"
              type="number"
              min="0"
              {...register('principal', { required: true, min: 0 })}
            />
            <Input
              label="Current Outstanding (₹)"
              type="number"
              min="0"
              {...register('outstanding', { required: true, min: 0 })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Monthly EMI (₹)"
              type="number"
              min="0"
              {...register('emi', { required: true, min: 0 })}
            />
            <Input
              label="Interest Rate (%)"
              type="number"
              step="0.1"
              min="0"
              {...register('interest_rate', { required: true, min: 0 })}
            />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" type="button" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit">{editingItem ? 'Save Changes' : 'Add Liability'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
