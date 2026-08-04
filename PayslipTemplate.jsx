import { useRef, useState } from 'react';
import { ArrowLeft, FileDown, Loader2, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import PayslipDocument from './PayslipDocument';

export default function PayslipTemplate({ payslip, onBack }) {
  const docRef = useRef(null);
  const [saving, setSaving] = useState(false);

  const handleSavePdf = async () => {
    if (!docRef.current) return;
    setSaving(true);
    try {
      const canvas = await html2canvas(docRef.current, { scale: 2, backgroundColor: '#ffffff' });
      const img = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageW = pdf.internal.pageSize.getWidth();
      const imgH = (canvas.height * pageW) / canvas.width;
      pdf.addImage(img, 'PNG', 0, 0, pageW, imgH);
      pdf.save(`payslip-${payslip.employee_name || ''}.pdf`);
    } finally {
      setSaving(false);
    }
  };

  const handleEmail = () => {
    const subject = `Payslip - ${payslip.pay_period || ''} - ${payslip.employee_name || ''}`;
    const body = `Dear ${payslip.employee_name || 'Employee'},\n\nYour payslip for ${payslip.pay_period || 'the period'}:\n\nTotal Earnings: RM ${Number(payslip.gross_salary || 0).toFixed(2)}\nTotal Deductions: RM ${Number(payslip.total_deductions || 0).toFixed(2)}\nNet Pay: RM ${Number(payslip.net_salary || 0).toFixed(2)}\n\nThank you.`;
    window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Action Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-white">
        <Button variant="ghost" onClick={onBack} className="gap-2 text-foreground">
          <ArrowLeft size={18} /> Back
        </Button>
        <h2 className="text-[18px] font-bold text-foreground">Payslip Preview</h2>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleEmail} className="gap-2 text-blue-600 border-blue-200 hover:bg-blue-50">
            <Mail size={16} /> Email
          </Button>
          <Button onClick={handleSavePdf} disabled={saving} className="gap-2 bg-red-600 hover:bg-red-700 text-white">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <FileDown size={16} />} Save as PDF
          </Button>
        </div>
      </div>

      {/* Document */}
      <div className="flex-1 overflow-y-auto bg-gray-100 p-6">
        <div ref={docRef}>
          <PayslipDocument payslip={payslip} />
        </div>
      </div>
    </div>
  );
}