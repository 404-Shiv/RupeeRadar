import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { StatusBadge } from '../components/shared/Badge';
import { ProgressBar } from '../components/shared/ProgressBar';
import { Button } from '../components/shared/Button';
import { Modal } from '../components/shared/Modal';
import { Input, Select, Textarea } from '../components/shared/Input';
import useAuthStore from '../store/authStore';
import useEssentialStore from '../store/essentialStore';

export default function Essentials() {
  const { profile, userType } = useAuthStore();
  const { essentials, fetchEssentials, initializeDefaults, updateEssential } = useEssentialStore();
  const [editingItem, setEditingItem] = useState(null);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    if (profile?.id) {
      fetchEssentials(profile.id).then(() => {
        // We use a slight hack here: if essentials is empty, the store didn't have any items yet
        // In a real app we might check if they've never been initialized.
        // For now, if the array is empty after fetch, we initialize.
        useEssentialStore.getState().essentials.length === 0 && initializeDefaults(profile.id, userType);
      });
    }
  }, [profile?.id, userType, fetchEssentials, initializeDefaults]);

  const goodCount = essentials.filter((e) => e.status === 'good').length;
  const totalCount = essentials.length || 1; // prevent div by zero
  const score = Math.round((goodCount / totalCount) * 100);

  const openEdit = (item) => {
    setEditingItem(item);
    reset({
      status: item.status,
      progress: item.progress,
      detail: item.detail
    });
  };

  const onSubmit = async (data) => {
    if (editingItem) {
      await updateEssential(editingItem.id, {
        status: data.status,
        progress: Number(data.progress),
        detail: data.detail
      });
      setEditingItem(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Financial Essentials</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Check if your financial safety net is in place
        </p>
      </div>

      {/* Overall Score */}
      <Card className="p-8 text-center animate-fade-in" hover={false}>
        <div className="inline-flex items-center justify-center w-32 h-32 rounded-full relative mb-4"
          style={{ background: `conic-gradient(${score >= 80 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444'} ${score * 3.6}deg, var(--bg-tertiary) 0deg)` }}>
          <div className="w-24 h-24 rounded-full flex items-center justify-center" style={{ background: 'var(--card-bg)' }}>
            <div>
              <p className="text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>{score}%</p>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Score</p>
            </div>
          </div>
        </div>
        <h2 className="text-xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
          {score >= 80 ? 'Great Job!' : score >= 50 ? 'Almost There!' : 'Needs Attention'}
        </h2>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {goodCount} of {essentials.length} essentials covered
        </p>
      </Card>

      {/* Checklist */}
      <div className="space-y-4">
        {essentials.map((item) => (
          <Card key={item.id} className="p-5 animate-fade-in" hover={false}>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-3">
              <div className="flex-1">
                <h3 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>{item.name}</h3>
                <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>Rule: {item.rule}</p>
              </div>
              <div className="flex items-center gap-4">
                 <StatusBadge status={item.status} />
                 <Button variant="outline" size="sm" onClick={() => openEdit(item)}>Update</Button>
              </div>
            </div>
            <ProgressBar value={item.progress} max={100} size="sm"
              color={item.status === 'good' ? 'emerald' : item.status === 'review' ? 'amber' : 'red'} showPercent={false} />
            {item.detail && (
               <p className="text-sm mt-3 p-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)]" style={{ color: 'var(--text-secondary)' }}>
                 {item.detail}
               </p>
            )}
          </Card>
        ))}
      </div>
      
      {/* Edit Modal */}
      <Modal isOpen={!!editingItem} onClose={() => setEditingItem(null)} title={`Update ${editingItem?.name}`}>
         <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Select
               label="Status"
               {...register('status', { required: true })}
               options={[
                  { value: 'good', label: 'Good' },
                  { value: 'review', label: 'Needs Review' },
                  { value: 'not-set', label: 'Not Set' }
               ]}
            />
            <Input
               label="Progress (%)"
               type="number"
               min="0"
               max="100"
               {...register('progress', { required: true, min: 0, max: 100 })}
            />
            <Textarea
               label="Details / Notes"
               {...register('detail')}
               placeholder="Current status details..."
            />
            <div className="flex justify-end gap-3 pt-4">
               <Button variant="ghost" type="button" onClick={() => setEditingItem(null)}>Cancel</Button>
               <Button type="submit">Save Changes</Button>
            </div>
         </form>
      </Modal>
    </div>
  );
}
