import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getMonthKey(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d)) return null;
  return { year: d.getFullYear(), month: d.getMonth() };
}

export default function FinancialChart({ payments = [], payslips = [] }) {
  const [view, setView] = useState('monthly');

  const now = new Date();
  const currentYear = now.getFullYear();

  // Monthly: revenue (payments) vs expenses (payslips) per month for current year
  const monthlyData = MONTH_NAMES.map((m, idx) => {
    const revenue = payments
      .filter(p => {
        const k = getMonthKey(p.payment_date);
        return k && k.year === currentYear && k.month === idx;
      })
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    const expenses = payslips
      .filter(p => {
        const k = getMonthKey(p.pay_date || p.pay_period);
        return k && k.year === currentYear && k.month === idx;
      })
      .reduce((sum, p) => sum + (Number(p.gross_salary) || 0), 0);

    return { period: m, Revenue: revenue, Expenses: expenses };
  });

  // Yearly: revenue vs expenses per year (last 5 years including current)
  const years = [];
  for (let y = currentYear - 4; y <= currentYear; y++) years.push(y);

  const yearlyData = years.map(y => {
    const revenue = payments
      .filter(p => { const k = getMonthKey(p.payment_date); return k && k.year === y; })
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    const expenses = payslips
      .filter(p => { const k = getMonthKey(p.pay_date || p.pay_period); return k && k.year === y; })
      .reduce((sum, p) => sum + (Number(p.gross_salary) || 0), 0);

    return { period: String(y), Revenue: revenue, Expenses: expenses };
  });

  const chartData = view === 'monthly' ? monthlyData : yearlyData;

  const totalRevenue = chartData.reduce((s, d) => s + d.Revenue, 0);
  const totalExpenses = chartData.reduce((s, d) => s + d.Expenses, 0);
  const profit = totalRevenue - totalExpenses;

  const fmt = (n) => `RM ${Number(n).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  return (
    <div className="bg-white rounded-xl border border-border p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-[16px] font-semibold text-foreground">Revenue vs Expenses</h3>
        <div className="flex items-center gap-1 bg-secondary rounded-lg p-1">
          <button
            onClick={() => setView('monthly')}
            className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${view === 'monthly' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}
          >
            Monthly
          </button>
          <button
            onClick={() => setView('yearly')}
            className={`px-3 py-1 rounded-md text-[12px] font-medium transition-colors ${view === 'yearly' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}
          >
            Yearly
          </button>
        </div>
      </div>
      <p className="text-[12px] text-muted-foreground mb-4">
        {view === 'monthly' ? `Overview for ${currentYear}` : `Overview for ${currentYear - 4}–${currentYear}`}
      </p>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="rounded-lg bg-emerald-50 px-3 py-2">
          <p className="text-[11px] font-medium text-emerald-700">Total Revenue</p>
          <p className="text-[15px] font-bold text-emerald-600">{fmt(totalRevenue)}</p>
        </div>
        <div className="rounded-lg bg-red-50 px-3 py-2">
          <p className="text-[11px] font-medium text-red-700">Total Expenses</p>
          <p className="text-[15px] font-bold text-red-600">{fmt(totalExpenses)}</p>
        </div>
        <div className={`rounded-lg px-3 py-2 ${profit >= 0 ? 'bg-blue-50' : 'bg-orange-50'}`}>
          <p className={`text-[11px] font-medium ${profit >= 0 ? 'text-blue-700' : 'text-orange-700'}`}>
            {profit >= 0 ? 'Net Profit' : 'Net Loss'}
          </p>
          <p className={`text-[15px] font-bold ${profit >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>{fmt(profit)}</p>
        </div>
      </div>

      {/* Chart */}
      <div className="h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0e8e9" vertical={false} />
            <XAxis dataKey="period" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8a7f80' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#8a7f80' }} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v} />
            <Tooltip
              contentStyle={{ borderRadius: 10, border: '1px solid #e8e0e1', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', fontSize: 13 }}
              formatter={(v) => fmt(v)}
            />
            <Legend iconType="circle" wrapperStyle={{ fontSize: 13, paddingTop: 8 }} />
            <Bar dataKey="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={36} />
            <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}