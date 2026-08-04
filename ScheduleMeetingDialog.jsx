import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export default function ScheduleMeetingDialog({ open, onOpenChange, form, setForm, onSubmit, editing, isPending }) {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[480px] mx-4">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <Calendar size={18} className="text-primary" />
            <h2 className="text-[17px] font-bold text-foreground">
              {editing ? 'Edit Meeting' : 'Schedule New Meeting'}
            </h2>
          </div>
          <button onClick={() => onOpenChange(false)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <FormField label="Meeting Title" required>
            <Input placeholder="Enter meeting title" value={form.title || ''} 
              onChange={e => setForm({ ...form, title: e.target.value })} />
          </FormField>

          <FormField label="Client">
            <select value={form.client_name || ''} onChange={e => setForm({ ...form, client_name: e.target.value })}
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">Select a client</option>
              {clients.map(c => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Project (Optional)">
            <select value={form.project || ''} onChange={e => setForm({ ...form, project: e.target.value })}
              className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <option value="">No specific project</option>
              {projects.map(p => (
                <option key={p.id} value={p.name}>{p.name}</option>
              ))}
            </select>
          </FormField>

          <FormField label="Date & Time" required>
            <div className="grid grid-cols-2 gap-3">
              <Input type="date" value={form.date || ''} onChange={e => setForm({ ...form, date: e.target.value })} />
              <Input type="time" value={form.time || ''} onChange={e => setForm({ ...form, time: e.target.value })} />
            </div>
          </FormField>

          <FormField label="Attendees (comma-separated)">
            <Input placeholder="e.g. John Doe, Jane Smith" value={form.attendees || ''} 
              onChange={e => setForm({ ...form, attendees: e.target.value })} />
          </FormField>

          <FormField label="Agenda">
            <Textarea placeholder="Meeting agenda and topics to discuss..." value={form.agenda || ''}
              onChange={e => setForm({ ...form, agenda: e.target.value })} className="min-h-[100px] resize" />
          </FormField>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-lg text-muted-foreground">
            Cancel
          </Button>
          <Button onClick={(e) => { e.preventDefault(); onSubmit(form); }} disabled={isPending || !form.title || !form.date}
            className="bg-gray-900 hover:bg-gray-800 text-white rounded-lg px-6 font-semibold">
            {editing ? 'Update Meeting' : 'Schedule Meeting'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <div>
      <label className="text-[13px] font-medium text-foreground mb-1.5 block">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}