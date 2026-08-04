import { useMemo } from 'react';
import { format } from 'date-fns';
import { ArrowLeft, Mail, MessageCircle, FileDown, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCompanyProfiles } from '@/hooks/useCompanyProfiles';
import QuotationPreview from '@/components/quotations/QuotationPreview';

export default function QuotationTemplate({ quotation, client, onBack }) {
  const { lookup } = useCompanyProfiles();
  const brand = lookup(quotation.logo_brand);

  const items = useMemo(() => {
    try { return JSON.parse(quotation.line_items || '[]'); } catch { return []; }
  }, [quotation.line_items]);

  const computed = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + ((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)), 0);
    const discountPercent = Number(quotation.discount) || 0;
    const discountAmount = subtotal * (discountPercent / 100);
    const afterDiscount = subtotal - discountAmount;
    const sstPercent = Number(quotation.tax) || 0;
    const sstAmount = afterDiscount * (sstPercent / 100);
    const grandTotal = afterDiscount + sstAmount;
    const depositPercent = Number(quotation.deposit_percentage) || 0;
    const depositAmount = grandTotal * (depositPercent / 100);
    const remainingBalance = grandTotal - depositAmount;
    return { subtotal, discountPercent, discountAmount, sstPercent, sstAmount, grandTotal, depositPercent, depositAmount, remainingBalance };
  }, [items, quotation.discount, quotation.tax, quotation.deposit_percentage]);

  const handlePrint = () => window.print();
  const handleSavePdf = () => window.print();

  const handleWhatsApp = () => {
    const customerName = [quotation.bride_name, quotation.groom_name].filter(Boolean).join(' & ') || 'Customer';
    const lines = [
      `*QUOTATION ${quotation.quotation_number || ''}*`,
      `Dear ${customerName},`,
      `Here is your quotation summary:`,
      ...items.map((item, i) => `${i + 1}. ${item.name || 'Item'} - ${item.quantity || 0} x RM ${(item.unit_price || 0).toFixed(2)} = RM ${((item.quantity || 0) * (item.unit_price || 0)).toFixed(2)}`),
      `*Grand Total: RM ${computed.grandTotal.toFixed(2)}*`,
      ...(Number(quotation.deposit_percentage) > 0 ? [`Deposit (${quotation.deposit_percentage}%): RM ${computed.depositAmount.toFixed(2)}`, `Remaining: RM ${computed.remainingBalance.toFixed(2)}`] : []),
      `Valid Until: ${quotation.valid_until ? format(new Date(quotation.valid_until), 'dd MMM yyyy') : 'N/A'}`,
      `Thank you for choosing us!`,
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
  };

  const handleEmail = () => {
    const customerName = [quotation.bride_name, quotation.groom_name].filter(Boolean).join(' & ') || 'Customer';
    const subject = `Quotation ${quotation.quotation_number || ''} - ${brand.company}`;
    const body = `Dear ${customerName},\n\nPlease find your quotation details below:\n\nQuotation #: ${quotation.quotation_number || ''}\nQuotation Date: ${quotation.issued_date ? format(new Date(quotation.issued_date), 'dd MMM yyyy') : 'N/A'}\nValid Until: ${quotation.valid_until ? format(new Date(quotation.valid_until), 'dd MMM yyyy') : 'N/A'}\n\nGrand Total: RM ${computed.grandTotal.toFixed(2)}\n${Number(quotation.deposit_percentage) > 0 ? `Deposit (${quotation.deposit_percentage}%): RM ${computed.depositAmount.toFixed(2)}\nRemaining Balance: RM ${computed.remainingBalance.toFixed(2)}\n` : ''}\nThank you for choosing us.\n\nBest regards,`;
    window.location.href = `mailto:${quotation.email || client?.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Action Header — responsive */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-border bg-white">
        <Button variant="ghost" onClick={onBack} className="gap-2 text-foreground shrink-0">
          <ArrowLeft size={18} /> <span className="hidden sm:inline">Back</span>
        </Button>
        <h2 className="text-[14px] sm:text-[18px] font-bold text-foreground hidden sm:block">{quotation.title || 'Quotation'}</h2>
        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          <Button variant="outline" onClick={handlePrint} className="gap-1.5">
            <Printer size={16} /> <span className="hidden sm:inline">Print</span>
          </Button>
          <Button variant="outline" onClick={handleEmail} className="gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50">
            <Mail size={16} /> <span className="hidden sm:inline">Email</span>
          </Button>
          <Button variant="outline" onClick={handleWhatsApp} className="gap-1.5 text-green-600 border-green-200 hover:bg-green-50">
            <MessageCircle size={16} /> <span className="hidden sm:inline">WhatsApp</span>
          </Button>
          <Button onClick={handleSavePdf} className="gap-1.5 bg-gradient-to-r from-gold-dark to-gold hover:opacity-90 text-white">
            <FileDown size={16} /> <span className="hidden sm:inline">Download PDF</span><span className="sm:hidden">PDF</span>
          </Button>
        </div>
      </div>

      {/* Document — same QuotationPreview used in the live editor */}
      <div className="flex-1 overflow-y-auto bg-gray-100 p-3 sm:p-6">
        <div className="flex justify-center">
          <QuotationPreview form={quotation} items={items} computed={computed} />
        </div>
      </div>
    </div>
  );
}