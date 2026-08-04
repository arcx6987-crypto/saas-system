import { Plus, Trash2, Upload, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const EVENT_TYPES = ['Akad Nikah', 'Wedding Reception', 'Engagement', 'Henna Night', 'Full Package', 'Other'];

export const INVOICE_TERMS_TEMPLATES = {
  'Standard': `• Payment is due on or before the due date stated on this invoice.
• Please include the invoice number as the payment reference.
• Payments made are non-refundable unless otherwise agreed in writing.
• Outstanding balances may delay the delivery of services.
• This invoice serves as an official payment request.`,
  'Custom': ''
};

const emptyLineItem = { name: '', description: '', quantity: 1, unit_price: 0 };

const STATUS_STYLES = {
  draft: 'bg-amber-50 text-amber-700 border-amber-200',
  unpaid: 'bg-blue-50 text-blue-700 border-blue-200',
  partially_paid: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  paid: 'bg-green-50 text-green-700 border-green-200',
  overdue: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-gray-100 text-gray-500 border-gray-300',
};

const STATUS_LABELS = {
  draft: 'Draft',
  unpaid: 'Unpaid',
  partially_paid: 'Partial',
  paid: 'Paid',
  overdue: 'Overdue',
  cancelled: 'Cancelled',
};

const INVOICE_STATUSES = ['draft', 'unpaid', 'partially_paid', 'paid', 'overdue', 'cancelled'];

export default function InvoiceEditorForm({ form, setForm, items, setItems, computed, onUploadDuitNow, uploadingDuitNow }) {
  const handleFieldChange = (field, value) => setForm({ ...form, [field]: value });

  const addItem = () => setItems([...items, { ...emptyLineItem }]);
  const removeItem = (idx) => setItems(items.filter((_, i) => i !== idx));
  const updateItem = (idx, field, value) => {
    const updated = [...items];
    updated[idx] = { ...updated[idx], [field]: field === 'name' || field === 'description' ? value : Number(value) || 0 };
    setItems(updated);
  };

  const handleTermsTemplateChange = (templateName) => {
    setForm({
      ...form,
      terms_template: templateName,
      terms_conditions: templateName === 'Custom' ? (form.terms_conditions || '') : (INVOICE_TERMS_TEMPLATES[templateName] || ''),
    });
  };

  const fmtMoney = (n) => `RM ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="no-print h-1/2 lg:h-full lg:w-[520px] lg:shrink-0 overflow-y-auto bg-gradient-to-b from-gray-50/80 to-white p-5 space-y-4">
      {/* Section 1: Customer Information */}
      <SectionCard number={1} title="Customer Information">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Bride Name">
              <Input placeholder="Bride full name" value={form.bride_name || ''} onChange={e => handleFieldChange('bride_name', e.target.value)} className="h-9 text-sm" />
            </FormField>
            <FormField label="Groom Name">
              <Input placeholder="Groom full name" value={form.groom_name || ''} onChange={e => handleFieldChange('groom_name', e.target.value)} className="h-9 text-sm" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Contact Number">
              <Input placeholder="+60 12-345 6789" value={form.contact_number || ''} onChange={e => handleFieldChange('contact_number', e.target.value)} className="h-9 text-sm" />
            </FormField>
            <FormField label="Email">
              <Input type="email" placeholder="email@example.com" value={form.email || ''} onChange={e => handleFieldChange('email', e.target.value)} className="h-9 text-sm" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Wedding Date">
              <Input type="date" value={form.wedding_date || ''} onChange={e => handleFieldChange('wedding_date', e.target.value)} className="h-9 text-sm" />
            </FormField>
            <FormField label="Venue">
              <Input placeholder="Event venue" value={form.venue || ''} onChange={e => handleFieldChange('venue', e.target.value)} className="h-9 text-sm" />
            </FormField>
          </div>
          <FormField label="Event Type">
            <SelectField value={form.event_type || ''} onChange={v => handleFieldChange('event_type', v)} options={EVENT_TYPES} placeholder="Select event type" />
          </FormField>
        </div>
      </SectionCard>

      {/* Section 2: Invoice Information */}
      <SectionCard number={2} title="Invoice Information">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Invoice Number (Auto)">
              <Input value={form.invoice_number || ''} onChange={e => handleFieldChange('invoice_number', e.target.value)} className="h-9 text-sm bg-gray-50 font-mono" />
            </FormField>
            <FormField label="Invoice Date">
              <Input type="date" value={form.issued_date || ''} onChange={e => handleFieldChange('issued_date', e.target.value)} className="h-9 text-sm" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Payment Due Date">
              <Input type="date" value={form.due_date || ''} onChange={e => handleFieldChange('due_date', e.target.value)} className="h-9 text-sm" />
            </FormField>
            <FormField label="Manager">
              <Input placeholder="Enter manager name" value={form.salesperson || ''} onChange={e => handleFieldChange('salesperson', e.target.value)} className="h-9 text-sm" />
            </FormField>
          </div>
          {form.linked_docs && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg px-3 py-2">
              <span className="text-[10px] font-semibold text-purple-700 uppercase tracking-wider">Converted From: </span>
              <span className="text-[12px] font-bold text-purple-700">{form.linked_docs}</span>
            </div>
          )}
          <FormField label="Invoice Status">
            <div className="grid grid-cols-3 gap-1.5">
              {INVOICE_STATUSES.map(s => (
                <button key={s} type="button" onClick={() => handleFieldChange('status', s)}
                  className={`text-[10px] font-medium px-1 py-1.5 rounded-md border transition-colors ${
                    form.status === s ? STATUS_STYLES[s] : 'border-border text-muted-foreground hover:bg-gray-50'
                  }`}>
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </FormField>
        </div>
      </SectionCard>

      {/* Section 3: Package & Services */}
      <SectionCard number={3} title="Package & Services">
        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-1.5 text-[9px] font-semibold text-muted-foreground uppercase tracking-wider px-1">
            <div className="col-span-3">Package / Service</div>
            <div className="col-span-4">Description</div>
            <div className="col-span-1 text-center">Qty</div>
            <div className="col-span-2 text-right">Unit Price</div>
            <div className="col-span-1 text-right">Amount</div>
            <div className="col-span-1"></div>
          </div>
          {items.length === 0 ? (
            <p className="text-[12px] text-muted-foreground text-center py-5 border border-dashed border-border rounded-lg">No items added yet</p>
          ) : items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
              <div className="col-span-3">
                <Input placeholder="Package" value={item.name || ''} onChange={e => updateItem(idx, 'name', e.target.value)} className="h-8 text-[12px]" />
              </div>
              <div className="col-span-4">
                <Input placeholder="Description" value={item.description || ''} onChange={e => updateItem(idx, 'description', e.target.value)} className="h-8 text-[12px]" />
              </div>
              <div className="col-span-1">
                <Input type="number" value={item.quantity || ''} onChange={e => updateItem(idx, 'quantity', e.target.value)} className="h-8 text-[12px] text-center px-1" />
              </div>
              <div className="col-span-2">
                <Input type="number" value={item.unit_price || ''} onChange={e => updateItem(idx, 'unit_price', e.target.value)} className="h-8 text-[12px] text-right px-1" />
              </div>
              <div className="col-span-1 text-right text-[11px] font-medium text-foreground pr-1">
                {((item.quantity || 0) * (item.unit_price || 0)).toLocaleString()}
              </div>
              <div className="col-span-1 text-center">
                <button type="button" onClick={() => removeItem(idx)} className="text-muted-foreground hover:text-red-500 transition-colors">
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addItem} className="w-full mt-1 border-dashed text-[12px] h-8 gap-1.5 text-gold-dark hover:bg-gold-light hover:border-gold">
            <Plus size={14} /> Add Item
          </Button>
        </div>
      </SectionCard>

      {/* Section 4: Payment Summary */}
      <SectionCard number={4} title="Payment Summary">
        <div className="space-y-2">
          <SummaryRow label="Subtotal" value={fmtMoney(computed.subtotal)} />
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-muted-foreground">Discount (%)</span>
            <Input type="number" value={form.discount || ''} onChange={e => handleFieldChange('discount', e.target.value)} className="h-7 w-20 text-[12px] text-right" placeholder="0" />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-muted-foreground">SST (%)</span>
            <Input type="number" value={form.tax || ''} onChange={e => handleFieldChange('tax', e.target.value)} className="h-7 w-20 text-[12px] text-right" placeholder="0" />
          </div>
          <div className="flex justify-between bg-gold-light rounded-md px-2 py-1.5">
            <span className="text-[13px] font-bold text-gold-dark">Grand Total</span>
            <span className="text-[13px] font-bold text-gold-dark">{fmtMoney(computed.grandTotal)}</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="text-[12px] text-muted-foreground">Paid Amount (RM)</span>
            <Input type="number" value={form.paid_amount ?? ''} onChange={e => handleFieldChange('paid_amount', e.target.value)} className="h-7 w-20 text-[12px] text-right" placeholder="0" />
          </div>
          <SummaryRow label="Outstanding Balance" value={fmtMoney(computed.outstandingBalance)} bold />
        </div>
      </SectionCard>

      {/* Section 5: Payment Information */}
      <SectionCard number={5} title="Payment Information">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Bank Name">
              <Input placeholder="Maybank" value={form.bank_name || ''} onChange={e => handleFieldChange('bank_name', e.target.value)} className="h-9 text-sm" />
            </FormField>
            <FormField label="Account Name">
              <Input placeholder="Account holder" value={form.account_name || ''} onChange={e => handleFieldChange('account_name', e.target.value)} className="h-9 text-sm" />
            </FormField>
          </div>
          <FormField label="Account Number">
            <Input placeholder="1234567890" value={form.account_number || ''} onChange={e => handleFieldChange('account_number', e.target.value)} className="h-9 text-sm" />
          </FormField>
          <FormField label="Payment Reference">
            <Input placeholder="Payment ref / receipt no." value={form.payment_reference || ''} onChange={e => handleFieldChange('payment_reference', e.target.value)} className="h-9 text-sm" />
          </FormField>
          <FormField label="DuitNow QR">
            <div className="flex items-center gap-3">
              {form.duitnow_qr ? (
                <img src={form.duitnow_qr} alt="DuitNow QR" className="w-16 h-16 object-contain border border-border rounded-lg" />
              ) : (
                <div className="w-16 h-16 border border-dashed border-border rounded-lg flex items-center justify-center">
                  <Upload size={16} className="text-muted-foreground" />
                </div>
              )}
              <label className="cursor-pointer">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-md border border-border hover:bg-gray-50 transition-colors">
                  {uploadingDuitNow ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                  {form.duitnow_qr ? 'Change' : 'Upload'} QR
                </span>
                <input type="file" accept="image/*" className="hidden" onChange={e => onUploadDuitNow?.(e.target.files?.[0])} />
              </label>
            </div>
          </FormField>
        </div>
      </SectionCard>

      {/* Section 6: Invoice Terms & Conditions */}
      <SectionCard number={6} title="Invoice Terms & Conditions">
        <div className="space-y-3">
          <FormField label="Template">
            <SelectField value={form.terms_template || 'Standard'} onChange={handleTermsTemplateChange} options={Object.keys(INVOICE_TERMS_TEMPLATES)} placeholder="Select template" />
          </FormField>
          <FormField label="Terms & Conditions Text">
            <Textarea value={form.terms_conditions || ''} onChange={e => handleFieldChange('terms_conditions', e.target.value)} className="h-40 text-[12px] resize-y" placeholder="Enter terms and conditions..." />
          </FormField>
        </div>
      </SectionCard>
    </div>
  );
}

function SectionCard({ number, title, children }) {
  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-3 border-b border-border bg-gradient-to-r from-gold-light/50 to-transparent">
        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-gold text-white text-[11px] font-bold">{number}</span>
        <h3 className="text-[13px] font-semibold text-foreground">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="block text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">{label}</label>
      {children}
    </div>
  );
}

function SelectField({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
      <option value="">{placeholder}</option>
      {options.map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
    </select>
  );
}

function SummaryRow({ label, value, bold }) {
  return (
    <div className="flex justify-between">
      <span className={`text-[12px] ${bold ? 'font-bold text-foreground' : 'text-muted-foreground'}`}>{label}</span>
      <span className={`text-[12px] ${bold ? 'font-bold text-foreground' : 'font-medium text-foreground'}`}>{value}</span>
    </div>
  );
}