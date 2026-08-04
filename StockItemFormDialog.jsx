import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const CATEGORIES = [
  { value: 'gown', label: 'Gown' },
  { value: 'mens_suit', label: "Men's Suit" },
  { value: 'accessories', label: 'Accessories' },
];

const emptyForm = {
  name: '',
  category: 'gown',
  sku: '',
  size: '',
  color: '',
  quantity: '',
  unit_price: '',
  status: 'in_stock',
  notes: '',
};

export default function StockItemFormDialog({ open, onOpenChange, onSubmit, editing, isPending }) {
  const [form, setForm] = useState(editing || emptyForm);

  const handleChange = (field, value) => setForm({ ...form, [field]: value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      quantity: Number(form.quantity) || 0,
      unit_price: Number(form.unit_price) || 0,
    });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <form onSubmit={handleSubmit} className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[520px] mx-4 my-auto">
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-[18px] font-bold text-foreground">{editing ? 'Edit Stock Item' : 'New Stock Item'}</h2>
          <button type="button" onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground text-[20px] leading-none">&times;</button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <FormField label="Item Name" required>
            <Input placeholder="e.g. A-Line Wedding Gown" value={form.name} onChange={e => handleChange('name', e.target.value)} required />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category">
              <SelectInput value={form.category} onChange={v => handleChange('category', v)} options={CATEGORIES} />
            </FormField>
            <FormField label="SKU / Code">
              <Input placeholder="e.g. GWN-001" value={form.sku || ''} onChange={e => handleChange('sku', e.target.value)} />
            </FormField>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <FormField label="Size">
              <Input placeholder="M" value={form.size || ''} onChange={e => handleChange('size', e.target.value)} />
            </FormField>
            <FormField label="Color">
              <Input placeholder="Ivory" value={form.color || ''} onChange={e => handleChange('color', e.target.value)} />
            </FormField>
            <FormField label="Status">
              <SelectInput value={form.status} onChange={v => handleChange('status', v)} options={[
                { value: 'in_stock', label: 'In Stock' },
                { value: 'low_stock', label: 'Low Stock' },
                { value: 'out_of_stock', label: 'Out of Stock' },
              ]} />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Quantity">
              <Input type="number" placeholder="0" value={form.quantity} onChange={e => handleChange('quantity', e.target.value)} />
            </FormField>
            <FormField label="Unit Price (MYR)">
              <Input type="number" step="0.01" placeholder="0.00" value={form.unit_price} onChange={e => handleChange('unit_price', e.target.value)} />
            </FormField>
          </div>

          <FormField label="Notes">
            <Textarea placeholder="Additional notes" value={form.notes || ''} onChange={e => handleChange('notes', e.target.value)} className="h-16 resize-none text-[13px]" />
          </FormField>
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button type="submit" disabled={isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 font-semibold">
            {editing ? 'Update' : 'Add Item'}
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