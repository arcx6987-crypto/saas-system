import { cn } from '@/lib/utils';

export default function ClientMetricCard({ label, value, icon: Icon, color, borderColor }) {
  return (
    <div className="bg-white rounded-xl border p-5 flex items-start justify-between hover:shadow-md transition-shadow" 
      style={{ borderLeftWidth: 3, borderLeftColor: borderColor }}>
      <div>
        <p className="text-[13px] font-medium text-muted-foreground mb-1">{label}</p>
        <p className="text-[28px] font-bold text-foreground tracking-tight leading-none">{value}</p>
      </div>
      <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: color + '18' }}>
        <Icon size={20} style={{ color }} />
      </div>
    </div>
  );
}