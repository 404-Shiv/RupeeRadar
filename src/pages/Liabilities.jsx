import { useState } from 'react';
import { Plus, CreditCard, Trash2, Edit2 } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/shared/Card';
import { Button } from '../components/shared/Button';
import { Badge } from '../components/shared/Badge';
import { Modal } from '../components/shared/Modal';
import { Input, Select, Textarea } from '../components/shared/Input';
import { ProgressBar } from '../components/shared/ProgressBar';
import { EmptyState } from '../components/shared/EmptyState';
import { formatINRFull, formatDate } from '../utils/formatters';
import { useForm } from 'react-hook-form';

const LIABILITY_TYPES = [
  'Home Loan', 'Car Loan', 'Personal Loan', 'Credit Card',
  'Education Loan', 'Medical Loan', 'Other',
];

const DEMO_LIABILITIES = [
  { id: '1', type: 'Home Loan', lender: 'SBI', principal: 4500000, outstanding: 3200000, emi: 38000, interest_rate: 8.5, start_date: '2022-06-01', end_date: '2042-06-01' },
  { id: '2', type: 'Car Loan', lender: 'HDFC Bank', principal: 800000, outstanding: 420000, emi: 15500, interest_rate: 9.2, start_date: '2023-03-15', end_date: '2028-03-15' },
  { id: '3', type: 'Credit Card', lender: 'ICICI Bank', principal: 0, outstanding: 35000, emi: 0, interest_rate: 36, start_date: '', end_date: '' },
];

export default function Liabilities() {
  const [showForm, setShowForm] = useState(false);
  const { register, handleSubmit, reset } = useForm();
  const liabilities = DEMO_LIABILITIES;

  const totalOutstanding = liabilities.reduce((s, l) => s + (Number(l.outstanding) || 0), 0);
  const totalEMI = liabilities.reduce((s, l) => s + (Number(l.emi) || 0), 0);

  const onSubmit = (data) => { setShowForm(false); reset(); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Liabilities</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Track your loans, EMIs, and outstanding debts</p>
        </div>
        <Button size="sm" onClick={() => { reset(); setShowForm(true); }}>
          <Plus className="w-4 h-4" /> Add Liability
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Total Outstanding</p>
          <p className="text-2xl font-bold text-red-500">{formatINRFull(totalOutstanding)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Monthly EMI Burden</p>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(totalEMI)}/mo</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>Active Loans</p>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{liabilities.length}</p>
        </Card>
      </div>

      {/* Liability Cards */}
      {liabilities.length === 0 ? (
        <EmptyState icon={CreditCard} title="No liabilities" description="You're debt-free! 🎉"
          action={<Button onClick={() => setShowForm(true)}><Plus className="w-4 h-4" /> Add Liability</Button>} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 stagger-children">
          {liabilities.map((liability) => {
            const paidPercent = liability.principal > 0
              ? ((liability.principal - liability.outstanding) / liability.principal) * 100 : 0;
            return (
              <Card key={liability.id} className="p-5 animate-fade-in group">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold"
                      style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)' }}>
                      {liability.type.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{liability.type}</h3>
                      <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{liability.lender}</p>
                    </div>
                  </div>
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                    <button className="p-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30">
                      <Edit2 className="w-3.5 h-3.5 text-primary-500" />
                    </button>
                    <button className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30">
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-secondary)' }}>Outstanding</span>
                    <span className="font-bold text-red-500">{formatINRFull(liability.outstanding)}</span>
                  </div>
                  {liability.emi > 0 && (
                    <div className="flex justify-between text-sm">
                      <span style={{ color: 'var(--text-secondary)' }}>EMI</span>
                      <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{formatINRFull(liability.emi)}/mo</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-secondary)' }}>Interest Rate</span>
                    <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{liability.interest_rate}% p.a.</span>
                  </div>
                </div>

                {liability.principal > 0 && (
                  <ProgressBar value={paidPercent} max={100} label="Paid Off" size="sm" color="emerald" />
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      <Modal isOpen={showForm} onClose={() => { setShowForm(false); reset(); }} title="Add Liability" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select label="Type" {...register('type')}
              options={LIABILITY_TYPES.map((t) => ({ value: t, label: t }))} placeholder="Select type" />
            <Input label="Lender Name" {...register('lender')} placeholder="e.g., SBI" />
            <Input label="Principal Amount" type="number" {...register('principal')} placeholder="4500000" />
            <Input label="Outstanding Balance" type="number" {...register('outstanding')} placeholder="3200000" />
            <Input label="Monthly EMI" type="number" {...register('emi')} placeholder="38000" />
            <Input label="Interest Rate (%)" type="number" step="0.1" {...register('interest_rate')} placeholder="8.5" />
            <Input label="Start Date" type="date" {...register('start_date')} />
            <Input label="End Date" type="date" {...register('end_date')} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" type="button" onClick={() => { setShowForm(false); reset(); }}>Cancel</Button>
            <Button type="submit">Add Liability</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
