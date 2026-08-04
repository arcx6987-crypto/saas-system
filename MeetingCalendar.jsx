import { useMemo } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MeetingCalendar({ meetings, currentMonth, onMonthChange, onDateClick }) {
  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(currentMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(currentMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const getMeetingsForDate = (date) => {
    return meetings.filter(m => m.date && isSameDay(new Date(m.date), date))
      .sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  };

  const prevMonth = () => onMonthChange(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  const nextMonth = () => onMonthChange(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  const goToday = () => onMonthChange(new Date());

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white rounded-xl border border-border overflow-hidden">
      {/* Calendar Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-1.5 rounded-lg hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronLeft size={18} />
          </button>
          <h3 className="text-[16px] font-semibold text-foreground min-w-[130px] text-center">
            {format(currentMonth, 'MMMM yyyy')}
          </h3>
          <button onClick={nextMonth} className="p-1.5 rounded-lg hover:bg-secondary/50 text-muted-foreground hover:text-foreground transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>
        <Button variant="outline" size="sm" onClick={goToday} className="text-[13px] rounded-lg h-8">
          Today
        </Button>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7">
        {weekDays.map(d => (
          <div key={d} className="text-center py-2.5 text-[12px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border">
            {d}
          </div>
        ))}
        {days.map((day, i) => {
          const dayMeetings = getMeetingsForDate(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const today = isToday(day);

          return (
            <div
              key={i}
              onClick={() => onDateClick(day)}
              className={`min-h-[90px] p-1.5 border-b border-r border-border cursor-pointer hover:bg-secondary/10 transition-colors
                ${!isCurrentMonth ? 'bg-muted/30' : ''}
                ${today ? 'ring-2 ring-primary ring-inset' : ''}
              `}
            >
              <span className={`inline-flex items-center justify-center w-6 h-6 text-[12px] rounded-full mb-1
                ${today ? 'bg-primary text-white font-bold' : isCurrentMonth ? 'text-foreground font-medium' : 'text-muted-foreground'}
              `}>
                {format(day, 'd')}
              </span>
              <div className="space-y-0.5">
                {dayMeetings.slice(0, 3).map(m => (
                  <div key={m.id} className="text-[10px] px-1.5 py-0.5 rounded bg-[#fff3e0] text-foreground truncate leading-tight">
                    {m.time && <span className="font-medium">{m.time}</span>}
                    {m.time && ' - '}
                    {m.title}
                  </div>
                ))}
                {dayMeetings.length > 3 && (
                  <div className="text-[10px] px-1.5 text-muted-foreground">
                    +{dayMeetings.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}