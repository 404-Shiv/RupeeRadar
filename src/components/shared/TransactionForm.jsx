import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Button } from './Button';
import { Input, Select, Textarea } from './Input';
import useAuthStore from '../../store/authStore';
import useIncomeStore from '../../store/incomeStore';
import useExpenseStore from '../../store/expenseStore';

const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Investments', 'Rent', 'Business', 'Dividends', 'Interest', 'Other'];
const EXPENSE_CATEGORIES = ['Rent', 'Food', 'Transport', 'Utilities', 'Shopping', 'Healthcare', 'Education', 'Entertainment', 'EMI', 'Insurance', 'Subscriptions', 'Other'];

export function TransactionForm({ onClose }) {
  const [type, setType] = useState('expense');
  const { register, handleSubmit, reset } = useForm();
  const { user, profile } = useAuthStore();
  const { addIncome } = useIncomeStore();
  const { addExpense } = useExpenseStore();
  const [loading, setLoading] = useState(false);

  const profileId = user?.id || profile?.id;
  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const entry = {
        ...data,
        profile_id: profileId,
        amount: Number(data.amount),
        date: data.date || new Date().toISOString().split('T')[0],
      };
      if (type === 'income') {
        await addIncome(entry);
      } else {
        await addExpense(entry);
      }
      reset();
      onClose?.();
    } catch (err) {
      console.error('Transaction error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Type Toggle */}
      <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: 'var(--border-color)' }}>
        <button
          type="button"
          onClick={() => setType('income')}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-all"
          style={
            type === 'income'
              ? { background: 'linear-gradient(135deg, #059669, #10b981)', color: '#fff' }
              : { background: 'var(--input-bg)', color: 'var(--text-secondary)' }
          }
        >
          <TrendingUp className="w-4 h-4" />
          Income
        </button>
        <button
          type="button"
          onClick={() => setType('expense')}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 text-sm font-medium transition-all"
          style={
            type === 'expense'
              ? { background: 'linear-gradient(135deg, #dc2626, #ef4444)', color: '#fff' }
              : { background: 'var(--input-bg)', color: 'var(--text-secondary)' }
          }
        >
          <TrendingDown className="w-4 h-4" />
          Expense
        </button>
      </div>

      {/* Category */}
      <Select
        label="Category"
        {...register('category', { required: true })}
        options={categories.map((c) => ({ value: c, label: c }))}
        placeholder="Select category"
      />

      {/* Amount */}
      <Input
        label="Amount (₹)"
        type="number"
        step="0.01"
        {...register('amount', { required: true })}
        placeholder="e.g., 5000"
      />

      {/* Date */}
      <Input
        label="Date"
        type="date"
        {...register('date')}
        defaultValue={new Date().toISOString().split('T')[0]}
      />

      {/* Notes */}
      <Textarea
        label="Notes (optional)"
        {...register('notes')}
        placeholder="Add any details..."
      />

      {/* Actions */}
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="ghost" type="button" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          Add {type === 'income' ? 'Income' : 'Expense'}
        </Button>
      </div>
    </form>
  );
}
