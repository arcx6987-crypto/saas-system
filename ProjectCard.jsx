import { Building2, Calendar, Flag, DollarSign, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

const statusConfig = {
  planning: { bg: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Planning' },
  in_progress: { bg: 'bg-blue-50 text-blue-700 border-blue-200', label: 'In Progress' },
  completed: { bg: 'bg-green-50 text-green-700 border-green-200', label: 'Completed' },
  on_hold: { bg: 'bg-slate-50 text-slate-600 border-slate-200', label: 'On Hold' },
  cancelled: { bg: 'bg-red-50 text-red-600 border-red-200', label: 'Cancelled' },
};

export default function ProjectCard({ project, onEdit, onDelete }) {
  const s = statusConfig[project.status] || statusConfig.planning;
  const progress = project.status === 'completed' ? 100 : project.status === 'in_progress' ? 50 : 0;

  return (
    <div className="bg-white rounded-xl border border-border p-5 hover:shadow-md transition-all duration-200 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="text-[15px] font-semibold text-foreground truncate">{project.name}</h3>
          <div className="flex items-center gap-1.5 mt-1.5 text-muted-foreground">
            <Building2 size={14} />
            <span className="text-[13px] truncate">{project.client_name || '—'}</span>
          </div>
        </div>
        <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border shrink-0 ${s.bg}`}>
          {s.label}
        </span>
      </div>

      {/* Progress */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[12px] font-medium text-muted-foreground">Progress</span>
          <span className="text-[12px] font-semibold text-foreground">{progress}%</span>
        </div>
        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Details */}
      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-border">
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Start</p>
            <p className="text-[12px] font-medium text-foreground truncate">
              {project.start_date ? format(new Date(project.start_date), 'MMM d, yyyy') : 'N/A'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <Flag size={13} className="text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">End</p>
            <p className="text-[12px] font-medium text-foreground truncate">
              {project.end_date ? format(new Date(project.end_date), 'MMM d, yyyy') : 'N/A'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <DollarSign size={13} className="text-muted-foreground shrink-0" />
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Value</p>
            <p className="text-[12px] font-semibold text-foreground truncate">
              {project.budget ? `$${Number(project.budget).toLocaleString()}` : '$0'}
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-1 pt-1 border-t border-border">
        <Button variant="ghost" size="icon" onClick={() => onEdit(project)} className="h-8 w-8 text-muted-foreground hover:text-foreground">
          <Pencil size={15} />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onDelete(project.id)} className="h-8 w-8 text-muted-foreground hover:text-red-500">
          <Trash2 size={15} />
        </Button>
      </div>
    </div>
  );
}