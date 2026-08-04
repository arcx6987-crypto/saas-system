import { X, Calendar, Pencil, ArrowRight, Clock } from 'lucide-react';
import { format, isSameDay } from 'date-fns';
import { Button } from '@/components/ui/button';

export default function DateMeetingsModal({ date, meetings, onClose, onEdit, onEnter }) {
  if (!date) return null;

  const dayMeetings = meetings.filter(m => m.date && isSameDay(new Date(m.date), date))
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''));

  if (dayMeetings.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[520px] mx-4 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-[20px] font-bold text-foreground">{format(date, 'MMMM d, yyyy')}</h2>
            <p className="text-[13px] text-muted-foreground mt-0.5">{dayMeetings.length} Meeting{dayMeetings.length > 1 ? 's' : ''} Scheduled</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Meeting Cards */}
        <div className="p-4 space-y-3">
          {dayMeetings.map(m => (
            <div key={m.id} className="flex items-start gap-4 p-4 rounded-xl border border-border bg-white hover:shadow-sm transition-shadow">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-[12px] font-semibold text-muted-foreground flex items-center gap-1">
                    <Clock size={12} /> {m.time || '—'}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500 text-white uppercase tracking-wider">
                    Live
                  </span>
                </div>
                <h4 className="text-[16px] font-bold text-foreground mb-1">{m.title}</h4>
                {m.client_name && (
                  <p className="text-[13px] text-muted-foreground">Client: {m.client_name}</p>
                )}
              </div>
              <div className="flex flex-col gap-2 shrink-0">
                <Button variant="outline" size="sm" className="text-[12px] h-8 gap-1.5 rounded-lg w-full justify-start">
                  <Calendar size={14} /> Add to Calendar
                </Button>
                <Button variant="outline" size="sm" onClick={() => { onClose(); onEdit(m); }} className="text-[12px] h-8 gap-1.5 rounded-lg w-full justify-start">
                  <Pencil size={14} /> Edit
                </Button>
                <Button size="sm" onClick={() => { onClose(); onEnter(m); }} className="text-[12px] h-8 gap-1.5 rounded-lg w-full justify-start bg-red-600 hover:bg-red-700 text-white">
                  <ArrowRight size={14} /> Enter
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}