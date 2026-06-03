import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Target, Plus, Search, Edit2, Trash2 } from 'lucide-react';
import { Card } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Input, Select } from '../components/shared/Input';
import { Modal } from '../components/shared/Modal';
import { ProgressBar } from '../components/shared/ProgressBar';
import { StatusBadge } from '../components/shared/Badge';
import useAuthStore from '../store/authStore';
import useGoalStore from '../store/goalStore';
import useAssetStore from '../store/assetStore';
import { formatINR, formatINRFull } from '../utils/formatters';

export default function Goals() {
  const { profile } = useAuthStore();
  const { assets } = useAssetStore();
  const { goals, addGoal, updateGoal, deleteGoal, getGoalProgress, getGoalStatus } = useGoalStore();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const { register, handleSubmit, reset } = useForm();

  const filteredGoals = goals.filter(g => 
    g.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openAdd = () => {
    setEditingItem(null);
    reset({
      name: '',
      target_amount: '',
      current_amount: '',
      target_date: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0]
    });
    setShowAddModal(true);
  };

  const openEdit = (item) => {
    setEditingItem(item);
    reset({
      name: item.name,
      target_amount: item.target_amount,
      current_amount: item.current_amount,
      target_date: item.target_date ? new Date(item.target_date).toISOString().split('T')[0] : ''
    });
    setShowAddModal(true);
  };

  const onSubmit = async (data) => {
    if (!profile?.id) return;
    
    const goalData = {
      profile_id: profile.id,
      name: data.name,
      target_amount: Number(data.target_amount),
      current_amount: Number(data.current_amount),
      target_date: data.target_date || null
    };

    if (editingItem) {
      await updateGoal(editingItem.id, goalData);
    } else {
      await addGoal(goalData);
    }
    
    setShowAddModal(false);
    reset();
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this goal?')) {
      await deleteGoal(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--text-primary)' }}>Financial Goals</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Track your progress towards major life milestones
          </p>
        </div>
        <Button onClick={openAdd}>
          <Plus className="w-4 h-4 mr-2" />
          Add Goal
        </Button>
      </div>

      <Card className="animate-fade-in" hover={false}>
        <div className="p-6 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
            <input
              type="text"
              placeholder="Search goals..."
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

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGoals.length === 0 ? (
             <div className="col-span-full py-8 text-center" style={{ color: 'var(--text-secondary)' }}>
               No goals found. Start planning your future!
             </div>
          ) : (
            filteredGoals.map((goal) => {
              // Priority: Use current_amount if set > 0, otherwise calculate from linked assets
              let progressPercent = 0;
              let currentVal = Number(goal.current_amount) || 0;
              
              if (currentVal > 0) {
                 progressPercent = (currentVal / goal.target_amount) * 100;
              } else {
                 progressPercent = getGoalProgress(goal, assets);
                 currentVal = (progressPercent / 100) * goal.target_amount;
              }
              
              const status = getGoalStatus(progressPercent);

              return (
                <div key={goal.id} className="p-5 rounded-2xl border transition-all hover:shadow-lg flex flex-col justify-between"
                     style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
                  <div>
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-indigo-500/10">
                          <Target className="w-5 h-5 text-indigo-500" />
                        </div>
                        <div>
                          <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{goal.name}</h3>
                          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                            Target: {goal.target_date ? new Date(goal.target_date).toLocaleDateString() : 'No date'}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => openEdit(goal)} className="p-1.5 rounded hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)]">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(goal.id)} className="p-1.5 rounded hover:bg-red-500/10 text-red-500">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex justify-between items-end mb-2">
                      <div>
                        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                          {formatINRFull(currentVal)}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          of {formatINRFull(goal.target_amount)}
                        </p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium bg-${status.color}-500/10 text-${status.color}-500`}>
                        {status.label}
                      </span>
                    </div>

                    <ProgressBar value={currentVal} max={goal.target_amount} color={status.color} />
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
        title={editingItem ? "Edit Goal" : "Create New Goal"}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Goal Name"
            placeholder="e.g., Buy a House"
            {...register('name', { required: true })}
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Target Amount (₹)"
              type="number"
              min="1"
              {...register('target_amount', { required: true, min: 1 })}
            />
            <Input
              label="Current Saved (₹)"
              type="number"
              min="0"
              {...register('current_amount', { required: true, min: 0 })}
            />
          </div>
          <Input
            label="Target Date"
            type="date"
            {...register('target_date')}
          />
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="ghost" type="button" onClick={() => setShowAddModal(false)}>Cancel</Button>
            <Button type="submit">{editingItem ? 'Save Changes' : 'Save Goal'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
