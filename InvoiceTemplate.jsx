import { useMemo } from 'react';
import { format } from 'date-fns';
import { ArrowLeft, Mail, MessageCircle, FileDown, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCompanyProfiles } from '@/hooks/useCompanyProfiles';
import InvoicePreview from '@/components/invoices/InvoicePreview';

export default function InvoiceTemplate({ invoice, client, onBack }) {
  const { lookup } = useCompanyProfiles();
  const brand = lookup(invoice.logo_brand);

  const items = useMemo(() => {
    try { return JSON.parse(invoice.line_items || '[]'); } catch { return []; }
  }, [invoice.line_items]);

  const computed = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + ((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)), 0);
    const discountAmount = subtotal * ((Number(invoice.discount) || 0) / 100);
    const afterDiscount = subtotal - discountAmount;
    const sstAmount = afterDiscount * ((Number(invoice.tax) || 0) / 100);
    const grandTotal = afterDiscount + sstAmount;
    const paidAmount = Number(invoice.paid_amount) || 0;
    const outstandingBalance = grandTotal - paidAmount;
    return { subtotal, discountAmount, sstAmount, grandTotal, paidAmount, outstandingBalance };
  }, [items, invoice.discount, invoice.tax, invoice.paid_amount]);

  const handlePrint = () => window.print();
  const handleSavePdf = () => window.print();

  const handleWhatsApp = () => {
    const customerName = [invoice.bride_name, invoice.groom_name].filter(Boolean).join(' & ') || invoice.client_name || 'Customer';
    const lines = [
      `*INVOICE ${invoice.invoice_number || ''}*`,
      `Dear ${customerName},`,
      `Here is your invoice summary:`,
      ...items.map((item, i) => `${i + 1}. ${item.name || 'Item'} - ${item.quantity || 0} x RM ${(item.unit_price || 0).toFixed(2)} = RM ${((item.quantity || 0) * (item.unit_price || 0)).toFixed(2)}`),
      `*Grand Total: RM ${computed.grandTotal.toFixed(2)}*`,
      ...(computed.paidAmount > 0 ? [`Paid: RM ${computed.paidAmount.toFixed(2)}`] : []),
      ...(computed.outstandingBalance > 0 ? [`Outstanding: RM ${computed.outstandingBalance.toFixed(2)}`] : []),
      `Due Date: ${invoice.due_date ? format(new Date(invoice.due_date), 'dd MMM yyyy') : 'N/A'}`,
      `Thank you for choosing us!`,
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
  };

  const handleEmail = () => {
    const customerName = [invoice.bride_name, invoice.groom_name].filter(Boolean).join(' & ') || invoice.client_name || 'Customer';
    const subject = `Invoice ${invoice.invoice_number || ''} - ${brand.company}`;
    const body = `Dear ${customerName},\n\nPlease find your invoice details below:\n\nInvoice #: ${invoice.invoice_number || ''}\nInvoice Date: ${invoice.issued_date ? format(new Date(invoice.issued_date), 'dd MMM yyyy') : 'N/A'}\nDue Date: ${invoice.due_date ? format(new Date(invoice.due_date), 'dd MMM yyyy') : 'N/A'}\n\nGrand Total: RM ${computed.grandTotal.toFixed(2)}\n${computed.paidAmount > 0 ? `Paid: RM ${computed.paidAmount.toFixed(2)}\nOutstanding: RM ${computed.outstandingBalance.toFixed(2)}\n` : ''}\nThank you for choosing us.\n\nBest regards,`;
    window.location.href = `mailto:${invoice.email || client?.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="flex flex-col h-full">
      {/* Action Header — responsive */}
      <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 border-b border-border bg-white">
        <Button variant="ghost" onClick={onBack} className="gap-2 text-foreground shrink-0">
          <ArrowLeft size={18} /> <span className="hidden sm:inline">Back</span>
        </Button>
        <h2 className="text-[14px] sm:text-[18px] font-bold text-foreground hidden sm:block">{invoice.title || 'Invoice'}</h2>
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

      {/* Document — same InvoicePreview used in the live editor */}
      <div className="flex-1 overflow-y-auto bg-gray-100 p-3 sm:p-6">
        <div className="flex justify-center">
          <InvoicePreview form={invoice} items={items} computed={computed} />
        </div>
      </div>
    </div>
  );
}