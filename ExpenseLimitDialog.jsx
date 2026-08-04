import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const CATEGORIES = [
  { value: 'utilities', label: 'Utilities' },
  { value: 'rent', label: 'Rent' },
  { value: 'payroll', label: 'Payroll' },
  { value: 'supplies', label: 'Supplies' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'transportation', label: 'Transportation' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'software', label: 'Software' },
  { value: 'other', label: 'Other' },
];

export default function ExpenseLimitDialog({ open, onOpenChange, onSubmit, editing, isPending, existingCategories = [] }) {
  const [category, setCategory] = useState(editing?.category || 'utilities');
  const [limit, setLimit] = useState(editing?.monthly_limit || '');

  if (!open) return null;

  const availableCategories = editing
    ? CATEGORIES
    : CATEGORIES.filter(c => !existingCategories.includes(c.value));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      category,
      monthly_limit: Number(limit) || 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <form onSubmit={handleSubmit} className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[400px] mx-4 my-auto">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-foreground">{editing ? 'Edit Limit' : 'Set Spending Limit'}</h2>
          <button type="button" onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground text-[20px] leading-none">&times;</button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
              {availableCategories.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">Monthly Limit (MYR)</label>
            <Input type="number" step="0.01" placeholder="0.00" value={limit} onChange={e => setLimit(e.target.value)} required />
          </div>
        </div>
        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" disabled={isPending || availableCategories.length === 0} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 font-semibold">
            {editing ? 'Update' : 'Set Limit'}
          </Button>
        </div>
      </form>
    </div>
  );
}