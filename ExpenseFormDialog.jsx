import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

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

const PAYMENT_METHODS = [
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'cash', label: 'Cash' },
  { value: 'credit_card', label: 'Credit Card' },
  { value: 'check', label: 'Check' },
  { value: 'online', label: 'Online' },
];

const emptyForm = {
  description: '',
  category: 'other',
  amount: '',
  payment_date: '',
  vendor: '',
  payment_method: 'bank_transfer',
  status: 'pending',
  recurring: false,
  notes: '',
};

export default function ExpenseFormDialog({ open, onOpenChange, onSubmit, editing, isPending }) {
  const [form, setForm] = useState(editing || emptyForm);

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      amount: Number(form.amount) || 0,
    });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <form onSubmit={handleSubmit} className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[560px] mx-4 my-auto">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-foreground">{editing ? 'Edit Expense' : 'New Expense'}</h2>
          <button type="button" onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground text-[20px] leading-none">&times;</button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <FormField label="Description" required>
            <Input placeholder="e.g. Office electricity bill" value={form.description} onChange={e => handleChange('description', e.target.value)} required />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category">
              <SelectInput value={form.category} onChange={v => handleChange('category', v)} options={CATEGORIES} />
            </FormField>
            <FormField label="Amount (MYR)" required>
              <Input type="number" step="0.01" placeholder="0.00" value={form.amount} onChange={e => handleChange('amount', e.target.value)} required />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Payment Date">
              <Input type="date" value={form.payment_date || ''} onChange={e => handleChange('payment_date', e.target.value)} />
            </FormField>
            <FormField label="Status">
              <SelectInput value={form.status} onChange={v => handleChange('status', v)} options={[
                { value: 'pending', label: 'Pending' },
                { value: 'paid', label: 'Paid' },
                { value: 'overdue', label: 'Overdue' },
              ]} />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Vendor / Supplier">
              <Input placeholder="e.g. TNB, landlord" value={form.vendor || ''} onChange={e => handleChange('vendor', e.target.value)} />
            </FormField>
            <FormField label="Payment Method">
              <SelectInput value={form.payment_method} onChange={v => handleChange('payment_method', v)} options={PAYMENT_METHODS} />
            </FormField>
          </div>

          <FormField label="Notes">
            <Textarea placeholder="Additional notes" value={form.notes || ''} onChange={e => handleChange('notes', e.target.value)} className="h-16 resize-none text-[13px]" />
          </FormField>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.recurring || false} onChange={e => handleChange('recurring', e.target.checked)} className="w-4 h-4 rounded accent-primary" />
            <span className="text-[13px] text-foreground">Recurring monthly expense</span>
          </label>
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 font-semibold">
            {editing ? 'Update' : 'Add Expense'}
          </Button>
        </div>
      </form>
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <div>
      <label className="block text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function SelectInput({ value, onChange, options }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
      {options.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
    </select>
  );
}