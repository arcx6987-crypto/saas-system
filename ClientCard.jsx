import { Mail, Phone, MapPin, User, ChevronRight } from 'lucide-react';

export default function ClientCard({ client, onEdit, onDelete, onViewProjects }) {
  const statusConfig = {
    active: { label: 'Active', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    potential: { label: 'Prospect', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    completed: { label: 'Inactive', bg: 'bg-slate-100', text: 'text-slate-500', border: 'border-slate-200' },
  };

  const cfg = statusConfig[client.status] || statusConfig.active;

  return (
    <div className="bg-white rounded-xl border border-border hover:shadow-md transition-shadow duration-200 flex flex-col">
      {/* Header */}
      <div className="p-5 pb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-[15px] font-bold text-primary">
              {client.name?.charAt(0)?.toUpperCase() || '?'}
            </span>
          </div>
          <div>
            <h4 className="text-[15px] font-semibold text-foreground leading-tight">{client.name}</h4>
            <span className={`inline-block text-[11px] font-medium px-2 py-0.5 rounded-full border mt-1 ${cfg.bg} ${cfg.text} ${cfg.border}`}>
              {cfg.label}
            </span>
          </div>
        </div>
        <div className="flex gap-0.5">
          <button onClick={() => onEdit(client)} className="p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
          <button onClick={() => onDelete(client.id)} className="p-1.5 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-colors">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Contact Info */}
      <div className="px-5 pb-3 space-y-1.5">
        {client.name && (
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <User size={12} className="shrink-0" />
            <span>{client.name}</span>
          </div>
        )}
        {client.email && (
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <Mail size={12} className="shrink-0" />
            <a href={`mailto:${client.email}`} className="hover:text-primary transition-colors truncate">{client.email}</a>
          </div>
        )}
        {client.phone && (
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <Phone size={12} className="shrink-0" />
            <span>{client.phone}</span>
          </div>
        )}
        {client.wedding_date && (
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <MapPin size={12} className="shrink-0" />
            <span>Wedding: {client.wedding_date}</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto px-5 py-3 border-t border-border flex items-center justify-between">
        <span className="text-[13px] font-medium text-foreground">
          Total Value: ${client.budget ? Number(client.budget).toLocaleString() : '0'}
        </span>
        <button onClick={() => onViewProjects?.(client)} className="text-[13px] font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-1">
          View Projects <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}