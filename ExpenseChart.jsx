import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const CATEGORY_COLORS = {
  utilities: '#3b82f6',
  rent: '#ef4444',
  payroll: '#8b5cf6',
  supplies: '#f59e0b',
  marketing: '#ec4899',
  transportation: '#10b981',
  maintenance: '#6366f1',
  software: '#14b8a6',
  other: '#6b7280',
};

const CATEGORY_LABELS = {
  utilities: 'Utilities',
  rent: 'Rent',
  payroll: 'Payroll',
  supplies: 'Supplies',
  marketing: 'Marketing',
  transportation: 'Transport',
  maintenance: 'Maintenance',
  software: 'Software',
  other: 'Other',
};

export default function ExpenseChart({ expenses, limits = [] }) {
  const byCategory = {};
  expenses.forEach(exp => {
    byCategory[exp.category] = (byCategory[exp.category] || 0) + (exp.amount || 0);
  });

  const limitMap = {};
  limits.forEach(l => { limitMap[l.category] = l.monthly_limit || 0; });

  const data = Object.keys({ ...byCategory, ...limitMap }).map(cat => ({
    category: cat,
    label: CATEGORY_LABELS[cat] || cat,
    spent: byCategory[cat] || 0,
    limit: limitMap[cat] || 0,
  })).sort((a, b) => b.spent - a.spent);

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-border p-8 text-center">
        <p className="text-muted-foreground text-[13px]">Add expenses and set limits to see your spending chart.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-border p-5">
      <h3 className="text-[15px] font-semibold text-foreground mb-1">Expenses by Category</h3>
      <p className="text-[12px] text-muted-foreground mb-4">Spending vs monthly limits (MYR)</p>
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
          <YAxis tick={{ fontSize: 11, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb', fontSize: 12 }}
            formatter={(value, name) => {
              const label = name === 'spent' ? 'Spent' : 'Limit';
              return [`RM ${Number(value).toLocaleString(undefined, { minimumFractionDigits: 2 })}`, label];
            }}
          />
          <Bar dataKey="spent" radius={[4, 4, 0, 0]} maxBarSize={50}>
            {data.map((entry, idx) => {
              const overLimit = entry.limit > 0 && entry.spent > entry.limit;
              return <Cell key={idx} fill={overLimit ? '#ef4444' : CATEGORY_COLORS[entry.category] || '#6b7280'} />;
            })}
          </Bar>
          <Bar dataKey="limit" radius={[4, 4, 0, 0]} maxBarSize={50}>
            {data.map((entry, idx) => <Cell key={idx} fill="#e5e7eb" />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex items-center gap-4 mt-3 justify-center">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-gray-200" />
          <span className="text-[11px] text-muted-foreground">Limit</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-blue-500" />
          <span className="text-[11px] text-muted-foreground">Spent</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span className="text-[11px] text-muted-foreground">Over limit</span>
        </div>
      </div>
    </div>
  );
}