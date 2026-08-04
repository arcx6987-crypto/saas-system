import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const PAYMENT_METHODS = ['cash', 'bank_transfer', 'credit_card', 'check', 'online'];
const METHOD_LABELS = { cash: 'Cash', bank_transfer: 'Bank Transfer', credit_card: 'Credit Card', check: 'Check', online: 'Online' };
const PAYMENT_TYPES = [
  { value: 'full_payment', label: 'Full Payment' },
  { value: 'partial_payment', label: 'Partial Payment' },
  { value: 'deposit', label: 'Deposit' },
];

export default function PaymentFormDialog({ open, onOpenChange, form, setForm, onSubmit, editing, isPending }) {
  const { data: clients = [] } = useQuery({
    queryKey: ['clients'],
    queryFn: () => base44.entities.Client.list(),
    enabled: open,
  });
  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
    queryFn: () => base44.entities.Project.list(),
    enabled: open,
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[480px] mx-4 my-auto">
        <div className="bg-[#fff5f5] px-6 py-4 flex items-center justify-between rounded-t-2xl border-b border-[#fce4e4]">
          <h2 className="text-[18px] font-bold text-foreground">
            {editing ? 'Edit Payment' : 'Record Payment'}
          </h2>
          <button onClick={() => onOpenChange(false)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <FormField label="Client" required>
            <SelectField value={form.client_name || ''} onChange={v => setForm({ ...form, client_name: v })}
              options={clients.map(c => c.name)} placeholder="Select client" />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Invoice Number">
              <Input placeholder="e.g. INV-001" value={form.invoice_number || ''} onChange={e => setForm({ ...form, invoice_number: e.target.value })} />
            </FormField>
            <FormField label="Reference Number">
              <Input placeholder="e.g. REF-001" value={form.reference_number || ''} onChange={e => setForm({ ...form, reference_number: e.target.value })} />
            </FormField>
          </div>

          <FormField label="Project">
            <SelectField value={form.project || ''} onChange={v => setForm({ ...form, project: v })}
              options={projects.map(p => p.name)} placeholder="Select project" />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Amount" required>
              <Input type="number" placeholder="0.00" value={form.amount || ''} onChange={e => setForm({ ...form, amount: e.target.value })} />
            </FormField>
            <FormField label="Payment Date">
              <Input type="date" value={form.payment_date || ''} onChange={e => setForm({ ...form, payment_date: e.target.value })} />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Payment Method">
              <select value={form.payment_method || 'bank_transfer'} onChange={e => setForm({ ...form, payment_method: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {PAYMENT_METHODS.map(m => (
                  <option key={m} value={m}>{METHOD_LABELS[m]}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Payment Type">
              <select value={form.payment_type || 'full_payment'} onChange={e => setForm({ ...form, payment_type: e.target.value })}
                className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {PAYMENT_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Notes">
            <Textarea placeholder="Add notes..." value={form.notes || ''} onChange={e => setForm({ ...form, notes: e.target.value })}
              className="h-20 resize-none" />
          </FormField>
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-between rounded-b-2xl">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="text-muted-foreground rounded-lg">Cancel</Button>
          <Button onClick={(e) => { e.preventDefault(); onSubmit(form); }} disabled={isPending}
            className="bg-gray-900 hover:bg-gray-800 text-white rounded-lg px-6 font-semibold">
            {editing ? 'Update Payment' : 'Record Payment'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <div>
      <label className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function SelectField({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <option value="">{placeholder}</option>
      {options.map((opt, i) => (
        <option key={i} value={opt}>{opt}</option>
      ))}
    </select>
  );
}