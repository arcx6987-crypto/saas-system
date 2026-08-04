import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { X, FolderOpen, Calendar, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  planning: { label: 'Planning', bg: 'bg-blue-50', text: 'text-blue-700' },
  in_progress: { label: 'In Progress', bg: 'bg-amber-50', text: 'text-amber-700' },
  completed: { label: 'Completed', bg: 'bg-emerald-50', text: 'text-emerald-700' },
  on_hold: { label: 'On Hold', bg: 'bg-slate-100', text: 'text-slate-600' },
  cancelled: { label: 'Cancelled', bg: 'bg-red-50', text: 'text-red-700' },
};

export default function ClientProjectsDialog({ client, onClose }) {
  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects', client?.name],
    queryFn: () => base44.entities.Project.list(),
    enabled: !!client,
  });

  const clientProjects = projects.filter(p => p.client_name === client?.name);

  return (
    <>
      {client && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[560px] max-h-[80vh] overflow-y-auto mx-4">
            <div className="bg-[#fff5f5] px-6 py-4 flex items-center justify-between rounded-t-2xl border-b border-[#fce4e4]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                  <FolderOpen size={16} className="text-white" />
                </div>
                <div>
                  <h2 className="text-[18px] font-bold text-foreground">{client.name}</h2>
                  <p className="text-[12px] text-muted-foreground">Projects for this client</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="p-6">
              {isLoading ? (
                <p className="text-center py-8 text-muted-foreground text-[14px]">Loading projects...</p>
              ) : clientProjects.length === 0 ? (
                <div className="text-center py-10">
                  <FolderOpen size={32} className="mx-auto text-muted-foreground/40 mb-3" />
                  <p className="text-[14px] text-muted-foreground">No projects found for this client</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {clientProjects.map(p => {
                    const cfg = STATUS_CONFIG[p.status] || STATUS_CONFIG.planning;
                    return (
                      <div key={p.id} className="border border-border rounded-xl p-4 hover:shadow-sm transition-shadow">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="text-[15px] font-semibold text-foreground">{p.name}</h4>
                          <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>{cfg.label}</span>
                        </div>
                        {p.description && <p className="text-[13px] text-muted-foreground mb-2">{p.description}</p>}
                        <div className="flex items-center gap-4 text-[12px] text-muted-foreground">
                          {p.start_date && (
                            <span className="flex items-center gap-1"><Calendar size={12} /> {format(new Date(p.start_date), 'MMM d, yyyy')}</span>
                          )}
                          {p.budget != null && (
                            <span className="flex items-center gap-1"><DollarSign size={12} /> ${Number(p.budget).toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}