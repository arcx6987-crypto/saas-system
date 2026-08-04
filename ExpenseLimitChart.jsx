import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis, Legend } from 'recharts';

const CATEGORY_LABELS = {
  utilities: 'Utilities', rent: 'Rent', payroll: 'Payroll', supplies: 'Supplies',
  marketing: 'Marketing', transportation: 'Transport', maintenance: 'Maintenance',
  software: 'Software', other: 'Other',
};

const CATEGORY_COLORS = {
  utilities: '#3b82f6', rent: '#ef4444', payroll: '#8b5cf6', supplies: '#f59e0b',
  marketing: '#ec4899', transportation: '#10b981', maintenance: '#6366f1',
  software: '#14b8a6', other: '#6b7280',
};

export default function ExpenseLimitChart({ expenses = [], limits = [] }) {
  if (limits.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-border p-8 text-center">
        <p className="text-muted-foreground text-[13px]">No spending limits set. Click "Set Limit" to start monitoring your budgets.</p>
      </div>
    );
  }

  const data = limits.map(l => {
    const spent = expenses.filter(e => e.category === l.category).reduce((s, e) => s + (e.amount || 0), 0);
    const pct = l.monthly_limit > 0 ? Math.round((spent / l.monthly_limit) * 100) : 0;
    return {
      category: l.category,
      label: CATEGORY_LABELS[l.category] || l.category,
      spent,
      limit: l.monthly_limit,
      pct: Math.min(pct, 100),
      over: spent > l.monthly_limit,
      fill: spent > l.monthly_limit ? '#ef4444' : pct > 75 ? '#f59e0b' : CATEGORY_COLORS[l.category] || '#6b7280',
    };
  });

  return (
    <div className="bg-white rounded-xl border border-border p-5">
      <h3 className="text-[15px] font-semibold text-foreground mb-1">Limit Monitor</h3>
      <p className="text-[12px] text-muted-foreground mb-4">Budget utilization by category — each ring shows % of limit used</p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Chart */}
        <ResponsiveContainer width="100%" height={300}>
          <RadialBarChart innerRadius="20%" outerRadius="100%" data={data} startAngle={90} endAngle={-270}>
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar background dataKey="pct" cornerRadius={6} />
            <Legend
              iconType="circle"
              layout="vertical"
              verticalAlign="middle"
              align="right"
              wrapperStyle={{ fontSize: 11 }}
              formatter={(value, entry) => {
                const item = data.find(d => d.label === value);
                if (!item) return value;
                return `${value}: RM ${item.spent.toLocaleString(undefined, { minimumFractionDigits: 0 })} / RM ${item.limit.toLocaleString(undefined, { minimumFractionDigits: 0 })}`;
              }}
            />
          </RadialBarChart>
        </ResponsiveContainer>

        {/* Status list */}
        <div className="space-y-2">
          {data.map(item => (
            <div key={item.category} className="flex items-center justify-between p-2.5 rounded-lg bg-secondary/20">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.fill }} />
                <span className="text-[12px] font-medium text-foreground">{item.label}</span>
              </div>
              <div className="text-right">
                <span className={`text-[13px] font-bold ${item.over ? 'text-red-600' : 'text-foreground'}`}>
                  {item.pct}%
                </span>
                <p className="text-[10px] text-muted-foreground">
                  RM {item.spent.toLocaleString(undefined, { minimumFractionDigits: 0 })} / RM {item.limit.toLocaleString(undefined, { minimumFractionDigits: 0 })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}