import { X, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function ProjectFormDialog({ open, onOpenChange, form, setForm, onSubmit, editing, isPending, clients = [] }) {
  const handleFieldChange = (field, value) => setForm({ ...form, [field]: value });
  const handleClientFieldChange = (field, value) => setForm({ ...form, new_client: { ...form.new_client, [field]: value } });

  const isNewClient = form.client_mode === 'new';

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
          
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
                  {editing ? 'Edit Project' : 'Add New Project'}
                </h2>
              </div>
              <button onClick={() => onOpenChange(false)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors">
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-5">
              <FormField label="Project Name" required>
                <Input placeholder="Enter project name" value={form.name} onChange={e => handleFieldChange('name', e.target.value)} required />
              </FormField>

              {/* Client Section */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[13px] font-semibold text-foreground">
                    Client {!editing && <span className="text-red-500">*</span>}
                  </label>
                  {!editing && (
                    <button
                      type="button"
                      onClick={() => handleFieldChange('client_mode', isNewClient ? 'existing' : 'new')}
                      className="text-[12px] font-medium px-3 py-1 rounded-full border border-border bg-white text-primary hover:border-primary/40 transition-colors flex items-center gap-1"
                    >
                      <UserPlus size={12} /> {isNewClient ? 'Use Existing' : 'New Client'}
                    </button>
                  )}
                </div>

                {editing || !isNewClient ? (
                  <select
                    value={form.client_name || ''}
                    onChange={e => handleFieldChange('client_name', e.target.value)}
                    className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <option value="">Select a client</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                ) : (
                  <div className="space-y-3 p-4 rounded-xl border border-dashed border-primary/30 bg-primary/5">
                    <div className="grid grid-cols-2 gap-3">
                      <FormField label="Company Name" required>
                        <Input placeholder="Client name" value={form.new_client?.name || ''} onChange={e => handleClientFieldChange('name', e.target.value)} required />
                      </FormField>
                      <FormField label="Contact Person">
                        <Input placeholder="Contact person" value={form.new_client?.contact_person || ''} onChange={e => handleClientFieldChange('contact_person', e.target.value)} />
                      </FormField>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField label="Email">
                        <Input type="email" placeholder="email@example.com" value={form.new_client?.email || ''} onChange={e => handleClientFieldChange('email', e.target.value)} />
                      </FormField>
                      <FormField label="Phone">
                        <Input placeholder="Phone number" value={form.new_client?.phone || ''} onChange={e => handleClientFieldChange('phone', e.target.value)} />
                      </FormField>
                    </div>
                    <p className="text-[11px] text-muted-foreground">This client will be created automatically when you save the project.</p>
                  </div>
                )}
              </div>

              <FormField label="Description">
                <Input placeholder="Enter project description" value={form.description} onChange={e => handleFieldChange('description', e.target.value)} />
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Start Date">
                  <Input type="date" value={form.start_date} onChange={e => handleFieldChange('start_date', e.target.value)} />
                </FormField>
                <FormField label="End Date">
                  <Input type="date" value={form.end_date} onChange={e => handleFieldChange('end_date', e.target.value)} />
                </FormField>
              </div>

              <FormField label="Project Value">
                <Input placeholder="Enter budget amount" type="number" value={form.budget} onChange={e => handleFieldChange('budget', e.target.value)} />
              </FormField>

              <FormField label="Status">
                <select 
                  value={form.status} 
                  onChange={e => handleFieldChange('status', e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  <option value="planning">Planning</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="on_hold">On Hold</option>
                  <option value="cancelled">Cancelled</option>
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
                {editing ? 'Update Project' : 'Add Project'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function FormField({ label, required, children }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[13px] font-semibold text-foreground">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      </div>
      {children}
    </div>
  );
}