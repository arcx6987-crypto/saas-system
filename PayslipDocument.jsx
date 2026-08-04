export default function PayslipDocument({ payslip }) {
  const fmtMoney = (n) =>
    `RM ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  const earnings = [
    { label: 'Basic Salary', amount: payslip.basic_salary },
    { label: 'Bonus', amount: payslip.bonus },
    { label: 'Allowance', amount: payslip.allowance },
    { label: 'Overtime', amount: payslip.overtime },
  ];

  const deductions = [
    { label: 'Employee EPF', amount: payslip.kwsp_amount, enabled: payslip.epf_enabled !== false },
    { label: 'Employee SOCSO', amount: payslip.perkeso_amount, enabled: payslip.socso_enabled !== false },
    { label: 'Employee EIS', amount: payslip.eis_amount, enabled: payslip.eis_enabled !== false },
    { label: 'PCB', amount: payslip.pcb_amount, enabled: payslip.pcb_enabled !== false },
    { label: 'Other Deductions', amount: payslip.other_deductions, enabled: true },
  ].filter(d => d.enabled);

  const employerContrib = [
    { label: 'EPF', amount: payslip.employer_epf, enabled: payslip.employer_epf_enabled !== false },
    { label: 'SOCSO', amount: payslip.employer_socso, enabled: payslip.employer_socso_enabled !== false },
    { label: 'EIS', amount: payslip.employer_eis, enabled: payslip.employer_eis_enabled !== false },
  ].filter(d => d.enabled);

  const infoLeft = [
    { label: 'Employee Name', value: payslip.employee_name },
    { label: 'Employee ID', value: payslip.employee_id },
    { label: 'NRIC', value: payslip.nric },
    { label: 'Contact No', value: payslip.contact_no },
  ];
  const infoRight = [
    { label: 'E-mail', value: payslip.email },
    { label: 'Department', value: payslip.department },
    { label: 'Designation', value: payslip.designation },
    { label: 'Pay Period', value: payslip.pay_period },
  ];

  return (
    <div className="bg-white shadow-lg mx-auto" style={{ maxWidth: '700px' }}>
      <div className="p-8">
        {/* Company Header - Name left, Logo right */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <h1 className="text-[20px] font-bold text-gray-900 uppercase tracking-tight">
              {payslip.company_name || 'Company Name'}
            </h1>
            {payslip.company_address && (
              <p className="text-[11px] text-gray-500 mt-0.5">{payslip.company_address}</p>
            )}
          </div>
          {payslip.company_logo && (
            <img
              src={payslip.company_logo}
              alt="Company Logo"
              className="w-16 h-16 object-contain shrink-0"
            />
          )}
        </div>

        {/* Green Bar */}
        <div className="h-1.5 bg-emerald-500 mb-5" />

        {/* Employee Info Grid - 2 columns with underline fields */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-3 mb-6">
          {infoLeft.map((item, i) => (
            <div key={i}>
              <span className="text-[11px] font-medium text-gray-500">{item.label}</span>
              <p className="text-[12px] text-gray-900 border-b border-gray-300 pb-1 mt-0.5">
                {item.value || '—'}
              </p>
            </div>
          ))}
          {infoRight.map((item, i) => (
            <div key={i}>
              <span className="text-[11px] font-medium text-gray-500">{item.label}</span>
              <p className="text-[12px] text-gray-900 border-b border-gray-300 pb-1 mt-0.5">
                {item.value || '—'}
              </p>
            </div>
          ))}
        </div>

        {/* Earnings vs Deductions */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Earnings */}
          <div>
            <table className="w-full border border-gray-300">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-300">
                  <th className="text-left px-3 py-1.5 text-[11px] font-semibold text-gray-700 uppercase">Earnings</th>
                  <th className="text-right px-3 py-1.5 text-[11px] font-semibold text-gray-700 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody>
                {earnings.map((e, i) => (
                  <tr key={i} className="border-b border-gray-200">
                    <td className="px-3 py-1.5 text-[12px] text-gray-700">{e.label}</td>
                    <td className="px-3 py-1.5 text-[12px] text-gray-900 text-right">{fmtMoney(e.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-gray-50 border-t-2 border-gray-300">
                  <td className="px-3 py-2 text-[12px] font-bold text-gray-900">Total Earnings</td>
                  <td className="px-3 py-2 text-[12px] font-bold text-gray-900 text-right">{fmtMoney(payslip.gross_salary)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Deductions */}
          <div>
            <table className="w-full border border-gray-300">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-300">
                  <th className="text-left px-3 py-1.5 text-[11px] font-semibold text-gray-700 uppercase">Deductions</th>
                  <th className="text-right px-3 py-1.5 text-[11px] font-semibold text-gray-700 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody>
                {deductions.map((d, i) => (
                  <tr key={i} className="border-b border-gray-200">
                    <td className="px-3 py-1.5 text-[12px] text-gray-700">{d.label}</td>
                    <td className="px-3 py-1.5 text-[12px] text-gray-900 text-right">{fmtMoney(d.amount)}</td>
                  </tr>
                ))}
                <tr className="bg-gray-50 border-b border-gray-200">
                  <td className="px-3 py-2 text-[12px] font-bold text-gray-900">Total Deductions</td>
                  <td className="px-3 py-2 text-[12px] font-bold text-gray-900 text-right">{fmtMoney(payslip.total_deductions)}</td>
                </tr>
                <tr className="bg-emerald-50">
                  <td className="px-3 py-2 text-[12px] font-bold text-gray-900">NET SALARY</td>
                  <td className="px-3 py-2 text-[13px] font-bold text-emerald-600 text-right">{fmtMoney(payslip.net_salary)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Employer Contribution */}
        {employerContrib.length > 0 && (
          <div className="mt-2">
            <table className="w-[48%] border border-gray-300">
              <thead>
                <tr className="bg-gray-100 border-b border-gray-300">
                  <th className="text-left px-3 py-1.5 text-[11px] font-semibold text-gray-700 uppercase">Employer Contribution</th>
                  <th className="text-right px-3 py-1.5 text-[11px] font-semibold text-gray-700 uppercase">Amount</th>
                </tr>
              </thead>
              <tbody>
                {employerContrib.map((d, i) => (
                  <tr key={i} className="border-b border-gray-200">
                    <td className="px-3 py-1.5 text-[12px] text-gray-700">{d.label}</td>
                    <td className="px-3 py-1.5 text-[12px] text-gray-900 text-right">{fmtMoney(d.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Notes */}
        {payslip.notes && (
          <div className="border-t border-gray-200 pt-3 mt-5">
            <p className="text-[11px] font-semibold text-gray-700 mb-1">Notes:</p>
            <p className="text-[11px] text-gray-600 whitespace-pre-line">{payslip.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}