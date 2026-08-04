import { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { Upload, Loader2, CheckCircle2, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import PayslipDocument from './PayslipDocument';

// Employee rates
const EPF_RATE = 11;
const SOCSO_RATE = 0.5;
const EIS_RATE = 0.2;
const SOCSO_CAP = 5000;

// Employer rates
const EMPLOYER_EPF_RATE = 13;
const EMPLOYER_SOCSO_RATE = 1.75;
const EMPLOYER_EIS_RATE = 0.2;

function calcPCB(basicSalary, epfAmount) {
  const personalRelief = 750;
  const chargeable = Math.max(0, basicSalary - epfAmount - personalRelief);
  if (chargeable <= 2500) return 0;
  if (chargeable <= 3500) return (chargeable - 2500) * 0.01;
  if (chargeable <= 5000) return 10 + (chargeable - 3500) * 0.03;
  if (chargeable <= 10000) return 55 + (chargeable - 5000) * 0.06;
  if (chargeable <= 15000) return 355 + (chargeable - 10000) * 0.11;
  if (chargeable <= 20000) return 905 + (chargeable - 15000) * 0.19;
  return 1855 + (chargeable - 20000) * 0.24;
}

export default function PayslipFormDialog({ open, onClose, form, setForm, onSubmit, editing, isPending }) {
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const basicSalary = Number(form.basic_salary) || 0;
  const bonus = Number(form.bonus) || 0;
  const allowance = Number(form.allowance) || 0;
  const overtime = Number(form.overtime) || 0;

  const epfEnabled = form.epf_enabled !== false;
  const socsoEnabled = form.socso_enabled !== false;
  const eisEnabled = form.eis_enabled !== false;
  const pcbEnabled = form.pcb_enabled !== false;
  const employerEpfEnabled = form.employer_epf_enabled !== false;
  const employerSocsoEnabled = form.employer_socso_enabled !== false;
  const employerEisEnabled = form.employer_eis_enabled !== false;

  const computed = useMemo(() => {
    const epf = epfEnabled ? Number((basicSalary * EPF_RATE / 100).toFixed(2)) : 0;
    const socsoBase = Math.min(basicSalary, SOCSO_CAP);
    const socso = socsoEnabled ? Number((socsoBase * SOCSO_RATE / 100).toFixed(2)) : 0;
    const eis = eisEnabled ? Number((socsoBase * EIS_RATE / 100).toFixed(2)) : 0;
    const pcb = pcbEnabled ? Number(calcPCB(basicSalary, epf).toFixed(2)) : 0;
    const otherDeductions = Number(form.other_deductions) || 0;
    const totalEarnings = basicSalary + bonus + allowance + overtime;
    const totalDeductions = epf + socso + eis + pcb + otherDeductions;
    const netSalary = totalEarnings - totalDeductions;

    const employerEpf = employerEpfEnabled ? Number((basicSalary * EMPLOYER_EPF_RATE / 100).toFixed(2)) : 0;
    const employerSocso = employerSocsoEnabled ? Number((socsoBase * EMPLOYER_SOCSO_RATE / 100).toFixed(2)) : 0;
    const employerEis = employerEisEnabled ? Number((socsoBase * EMPLOYER_EIS_RATE / 100).toFixed(2)) : 0;

    return { epf, socso, eis, pcb, otherDeductions, totalEarnings, totalDeductions, netSalary, employerEpf, employerSocso, employerEis };
  }, [basicSalary, bonus, allowance, overtime, form.other_deductions, epfEnabled, socsoEnabled, eisEnabled, pcbEnabled, employerEpfEnabled, employerSocsoEnabled, employerEisEnabled]);

  const previewData = {
    ...form,
    basic_salary: basicSalary,
    bonus, allowance, overtime,
    kwsp_amount: computed.epf,
    perkeso_amount: computed.socso,
    eis_amount: computed.eis,
    pcb_amount: computed.pcb,
    other_deductions: computed.otherDeductions,
    gross_salary: computed.totalEarnings,
    total_deductions: computed.totalDeductions,
    net_salary: computed.netSalary,
    employer_epf: computed.employerEpf,
    employer_socso: computed.employerSocso,
    employer_eis: computed.employerEis,
  };

  const handleFieldChange = (field, value) => setForm({ ...form, [field]: value });
  const toggleField = (field) => setForm({ ...form, [field]: !(form[field] !== false) });

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      handleFieldChange('company_logo', result.file_url);
    } catch (err) {
      console.error('Logo upload failed', err);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = () => {
    onSubmit(previewData);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-border">
        <h2 className="text-[18px] font-bold text-foreground">Payslip Details</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={onClose} className="rounded-lg">Cancel</Button>
          <Button onClick={handleSubmit} disabled={isPending} className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg px-5 font-semibold gap-2">
            {isPending && <Loader2 size={16} className="animate-spin" />}
            {editing ? 'Update Payslip' : 'Save Payslip'}
          </Button>
        </div>
      </div>

      {/* Two Columns */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Form */}
        <div className="w-1/2 overflow-y-auto p-6 space-y-5">
          {/* Company Information */}
          <Section title="Company Information">
            <div className="space-y-3">
              <FormField label="Company Name">
                <Input placeholder="e.g. VL Bridal Decor" value={form.company_name || ''} onChange={e => handleFieldChange('company_name', e.target.value)} />
              </FormField>
              <FormField label="Address">
                <Input placeholder="Company address" value={form.company_address || ''} onChange={e => handleFieldChange('company_address', e.target.value)} />
              </FormField>
              <FormField label="Company Logo">
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer">
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-input bg-white text-[13px] font-medium hover:bg-secondary transition-colors">
                      <Upload size={14} /> Choose File
                    </span>
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploadingLogo} />
                  </label>
                  <span className="text-[12px] text-muted-foreground">
                    {uploadingLogo ? 'Uploading...' : form.company_logo ? 'Logo uploaded ✓' : 'No file chosen'}
                  </span>
                  {form.company_logo && (
                    <img src={form.company_logo} alt="logo" className="w-10 h-10 object-contain rounded border border-border" />
                  )}
                </div>
              </FormField>
            </div>
          </Section>

          {/* Employee Details */}
          <Section title="Employee Details">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Employee Name" required>
                <Input placeholder="Employee name" value={form.employee_name || ''} onChange={e => handleFieldChange('employee_name', e.target.value)} />
              </FormField>
              <FormField label="Email">
                <Input type="email" placeholder="email@example.com" value={form.email || ''} onChange={e => handleFieldChange('email', e.target.value)} />
              </FormField>
              <FormField label="Employee ID">
                <Input placeholder="EMP-001" value={form.employee_id || ''} onChange={e => handleFieldChange('employee_id', e.target.value)} />
              </FormField>
              <FormField label="Department">
                <Input placeholder="e.g. MD" value={form.department || ''} onChange={e => handleFieldChange('department', e.target.value)} />
              </FormField>
              <FormField label="NRIC">
                <Input placeholder="e.g. 870921321" value={form.nric || ''} onChange={e => handleFieldChange('nric', e.target.value)} />
              </FormField>
              <FormField label="Designation">
                <Input placeholder="e.g. Director" value={form.designation || ''} onChange={e => handleFieldChange('designation', e.target.value)} />
              </FormField>
              <FormField label="Contact No">
                <Input placeholder="0123456789" value={form.contact_no || ''} onChange={e => handleFieldChange('contact_no', e.target.value)} />
              </FormField>
              <FormField label="Pay Period">
                <Input placeholder="e.g. July 2026" value={form.pay_period || ''} onChange={e => handleFieldChange('pay_period', e.target.value)} />
              </FormField>
            </div>
          </Section>

          {/* Earnings */}
          <Section title="Earnings (RM)">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Basic Salary" required>
                <Input type="number" placeholder="0.00" value={form.basic_salary || ''} onChange={e => handleFieldChange('basic_salary', e.target.value)} />
              </FormField>
              <FormField label="Bonus">
                <Input type="number" placeholder="0.00" value={form.bonus || ''} onChange={e => handleFieldChange('bonus', e.target.value)} />
              </FormField>
              <FormField label="Allowance">
                <Input type="number" placeholder="0.00" value={form.allowance || ''} onChange={e => handleFieldChange('allowance', e.target.value)} />
              </FormField>
              <FormField label="Overtime">
                <Input type="number" placeholder="0.00" value={form.overtime || ''} onChange={e => handleFieldChange('overtime', e.target.value)} />
              </FormField>
            </div>
            <div className="flex items-center justify-between mt-3 px-3 py-2 bg-emerald-50 rounded-lg">
              <span className="text-[13px] font-semibold text-gray-700">Total Earnings</span>
              <span className="text-[14px] font-bold text-emerald-600">RM {computed.totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </Section>

          {/* Deductions - Clickable */}
          <Section title="Deductions (RM)">
            <p className="text-[11px] text-muted-foreground mb-3">Click to toggle EPF, SOCSO, EIS, and PCB on/off.</p>
            <div className="space-y-2">
              <ClickableDeduction label="Employee EPF" rate="11%" amount={computed.epf} enabled={epfEnabled} onClick={() => toggleField('epf_enabled')} />
              <ClickableDeduction label="Employee SOCSO" rate="0.5%" amount={computed.socso} enabled={socsoEnabled} onClick={() => toggleField('socso_enabled')} />
              <ClickableDeduction label="Employee EIS" rate="0.2%" amount={computed.eis} enabled={eisEnabled} onClick={() => toggleField('eis_enabled')} />
              <ClickableDeduction label="PCB (Tax)" rate="MTD" amount={computed.pcb} enabled={pcbEnabled} onClick={() => toggleField('pcb_enabled')} />
              <div className="flex items-center justify-between border border-border rounded-lg px-3 py-2">
                <span className="text-[13px] text-gray-700">Other Deductions</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] text-muted-foreground">RM</span>
                  <Input type="number" placeholder="0.00" value={form.other_deductions || ''} onChange={e => handleFieldChange('other_deductions', e.target.value)} className="h-8 w-24 text-[13px] text-right" />
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between mt-3 px-3 py-2 bg-red-50 rounded-lg">
              <span className="text-[13px] font-semibold text-gray-700">Total Deductions</span>
              <span className="text-[14px] font-bold text-red-600">- RM {computed.totalDeductions.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex items-center justify-between mt-2 px-3 py-2.5 bg-gray-900 rounded-lg">
              <span className="text-[14px] font-bold text-white">Net Pay</span>
              <span className="text-[16px] font-bold text-emerald-400">RM {computed.netSalary.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </Section>

          {/* Employer Contribution - Clickable */}
          <Section title="Employer Contribution (RM)">
            <p className="text-[11px] text-muted-foreground mb-3">Click to toggle employer contributions.</p>
            <div className="space-y-2">
              <ClickableDeduction label="Employer EPF" rate="13%" amount={computed.employerEpf} enabled={employerEpfEnabled} onClick={() => toggleField('employer_epf_enabled')} />
              <ClickableDeduction label="Employer SOCSO" rate="1.75%" amount={computed.employerSocso} enabled={employerSocsoEnabled} onClick={() => toggleField('employer_socso_enabled')} />
              <ClickableDeduction label="Employer EIS" rate="0.2%" amount={computed.employerEis} enabled={employerEisEnabled} onClick={() => toggleField('employer_eis_enabled')} />
            </div>
          </Section>

          {/* Status + Notes */}
          <Section title="Status & Notes">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Status">
                <select value={form.status || 'draft'} onChange={e => handleFieldChange('status', e.target.value)} className="flex h-9 w-full rounded-md border border-input bg-white px-3 py-1 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                  <option value="draft">Draft</option>
                  <option value="approved">Approved</option>
                  <option value="paid">Paid</option>
                </select>
              </FormField>
              <FormField label="Pay Date">
                <Input type="date" value={form.pay_date || ''} onChange={e => handleFieldChange('pay_date', e.target.value)} />
              </FormField>
            </div>
            <FormField label="Notes">
              <Textarea placeholder="Add notes" value={form.notes || ''} onChange={e => handleFieldChange('notes', e.target.value)} className="h-16 resize-none mt-3" />
            </FormField>
          </Section>
        </div>

        {/* Right: Live Preview */}
        <div className="w-1/2 overflow-y-auto bg-gray-100 border-l border-border">
          <div className="text-center py-2">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">Live Preview</span>
          </div>
          <div className="px-6 pb-6">
            <PayslipDocument payslip={previewData} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-xl border border-border p-5">
      <h3 className="text-[13px] font-bold text-foreground uppercase tracking-wider mb-4">{title}</h3>
      {children}
    </div>
  );
}

function FormField({ label, required, children }) {
  return (
    <div>
      <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function ClickableDeduction({ label, rate, amount, enabled, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`flex items-center justify-between rounded-lg border-2 p-3 cursor-pointer transition-all duration-200 ${enabled ? 'border-emerald-400 bg-emerald-50' : 'border-gray-200 bg-white hover:bg-gray-50 opacity-60'}`}
    >
      <div className="flex items-center gap-2.5">
        {enabled ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Square size={18} className="text-gray-400" />}
        <div>
          <span className="text-[13px] font-medium text-gray-700">{label}</span>
          <span className="text-[11px] text-muted-foreground ml-2">({rate})</span>
        </div>
      </div>
      <span className="text-[13px] font-bold text-gray-900">RM {Number(amount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
    </div>
  );
}