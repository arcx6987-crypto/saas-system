import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ClientFormDialog({ open, onOpenChange, form, setForm, onSubmit, editing, isPending }) {
  const handleFieldChange = (field, value) => setForm({ ...form, [field]: value });

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
          
          {/* Dialog */}
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[520px] max-h-[90vh] overflow-y-auto mx-4">
            {/* Header */}
            <div className="bg-[#fff5f5] px-6 py-4 flex items-center justify-between rounded-t-2xl border-b border-[#fce4e4]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="9" x2="15" y2="15"/><line x1="15" y1="9" x2="9" y2="15"/>
                  </svg>
                </div>
                <h2 className="text-[18px] font-bold text-foreground">
                  {editing ? 'Edit Client' : 'Add New Client'}
                </h2>
              </div>
              <button onClick={() => onOpenChange(false)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <FormField label="Company Name" required>
                <Input placeholder="Enter company name" value={form.name} onChange={e => handleFieldChange('name', e.target.value)} required />
              </FormField>

              <FormField label="Contact Persons" required hasAdd>
                <Input placeholder="Enter contact person name" value={form.contact_person} onChange={e => handleFieldChange('contact_person', e.target.value)} />
              </FormField>

              <FormField label="Emails" required hasAdd>
                <Input placeholder="Enter email address" type="email" value={form.email} onChange={e => handleFieldChange('email', e.target.value)} />
              </FormField>

              <FormField label="Phone Numbers" hasAdd>
                <Input placeholder="Enter phone number" value={form.phone} onChange={e => handleFieldChange('phone', e.target.value)} />
              </FormField>

              <FormField label="WeChat IDs" hasAdd>
                <Input placeholder="Enter WeChat ID" value={form.wechat_id} onChange={e => handleFieldChange('wechat_id', e.target.value)} />
              </FormField>

              <FormField label="Addresses" hasAdd>
                <Input placeholder="Enter business address" value={form.address} onChange={e => handleFieldChange('address', e.target.value)} />
              </FormField>

              <FormField label="Status">
                <select 
                  value={form.status} 
                  onChange={e => handleFieldChange('status', e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="potential">Prospect</option>
                  <option value="active">Active</option>
                  <option value="completed">Inactive</option>
                </select>
              </FormField>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-border flex items-center justify-between rounded-b-2xl">
              <Button variant="ghost" onClick={() => onOpenChange(false)} className="text-muted-foreground hover:text-foreground">
                Cancel
              </Button>
              <Button onClick={onSubmit} disabled={isPending} className="bg-primary hover:bg-primary/90 text-white rounded-lg px-6 gap-2">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>
                </svg>
                {editing ? 'Update Client' : 'Add Client'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function FormField({ label, required, hasAdd, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[13px] font-semibold text-foreground">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
        {hasAdd && (
          <button type="button" className="text-[12px] font-medium px-3 py-1 rounded-full border border-border bg-white text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors">
            + Add {label.replace(/s$/, '')}
          </button>
        )}
      </div>
      {children}
    </div>
  );
}