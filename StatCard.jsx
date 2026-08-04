import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, trend, icon: Icon, iconColor, iconBg }) {
  return (
    <div className="bg-white rounded-xl border border-border p-5 flex items-start justify-between hover:shadow-md transition-shadow duration-200">
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-muted-foreground mb-1.5">{title}</p>
        <p className="text-[26px] font-bold text-foreground tracking-tight leading-none">{value}</p>
        {trend && (
          <div className="flex items-center gap-1 mt-2">
            {trend.startsWith('+') ? (
              <TrendingUp size={14} className="text-green-600" />
            ) : (
              <TrendingDown size={14} className="text-red-500" />
            )}
            <span className={`text-[12px] font-medium ${
              trend.startsWith('+') ? 'text-green-600' : 'text-red-500'
            }`}>
              {trend}
            </span>
          </div>
        )}
      </div>
      <div 
        className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
        style={{ backgroundColor: iconBg }}
      >
        {Icon && <Icon size={21} style={{ color: iconColor }} />}
      </div>
    </div>
  );
}