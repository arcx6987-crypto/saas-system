import { useState, useMemo, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Save, Eye, Download, Printer, MessageCircle, Mail, ChevronDown, Copy, Ban, Trash2, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyProfiles } from '@/hooks/useCompanyProfiles';
import { format } from 'date-fns';
import InvoiceEditorForm, { INVOICE_TERMS_TEMPLATES } from '@/components/invoices/InvoiceEditorForm';
import InvoicePreview from '@/components/invoices/InvoicePreview';

export default function InvoiceFormDialog({ open, onOpenChange, form, setForm, onSubmit, onDuplicate, onDelete, editing, isPending }) {
  const { toast } = useToast();
  const { profiles } = useCompanyProfiles();
  const [items, setItems] = useState([]);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [fullscreenPreview, setFullscreenPreview] = useState(false);
  const [uploadingDuitNow, setUploadingDuitNow] = useState(false);

  useEffect(() => {
    if (open) {
      try {
        const parsed = form.line_items ? JSON.parse(form.line_items) : [];
        setItems(parsed.length > 0 ? parsed : []);
      } catch { setItems([]); }
      if (!editing) {
        setForm(f => ({
          ...f,
          logo_brand: (!f.logo_brand && profiles.length > 0) ? profiles[0].brand_name : f.logo_brand,
          terms_conditions: f.terms_conditions || INVOICE_TERMS_TEMPLATES['Standard'],
          terms_template: f.terms_template || 'Standard',
        }));
      }
    } else {
      setFullscreenPreview(false);
      setMoreMenuOpen(false);
    }
  }, [open]);

  const computed = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + ((Number(item.quantity) || 0) * (Number(item.unit_price) || 0)), 0);
    const discountPercent = Number(form.discount) || 0;
    const discountAmount = subtotal * (discountPercent / 100);
    const afterDiscount = subtotal - discountAmount;
    const sstPercent = Number(form.tax) || 0;
    const sstAmount = afterDiscount * (sstPercent / 100);
    const grandTotal = afterDiscount + sstAmount;
    const paidAmount = Number(form.paid_amount) || 0;
    const outstandingBalance = grandTotal - paidAmount;
    return { subtotal, discountPercent, discountAmount, sstPercent, sstAmount, grandTotal, paidAmount, outstandingBalance };
  }, [items, form.discount, form.tax, form.paid_amount]);

  if (!open) return null;

  const handleFieldChange = (field, value) => setForm({ ...form, [field]: value });

  const buildSaveData = (status) => {
    const clientName = form.bride_name || form.groom_name
      ? [form.bride_name, form.groom_name].filter(Boolean).join(' & ')
      : form.client_name || '';
    return {
      ...form,
      client_name: clientName,
      line_items: JSON.stringify(items),
      subtotal: Number(computed.subtotal) || 0,
      discount: Number(form.discount) || 0,
      tax: Number(form.tax) || 0,
      amount: Number(computed.grandTotal) || 0,
      paid_amount: Number(computed.paidAmount) || 0,
      balance_due: Number(computed.outstandingBalance) || 0,
      status,
    };
  };

  const handleSaveDraft = () => {
    const data = buildSaveData('draft');
    setForm(data);
    onSubmit(data);
  };

  const handleSaveInvoice = () => {
    const status = form.status || 'unpaid';
    const data = buildSaveData(status);
    setForm(data);
    onSubmit(data);
  };

  const handlePrint = () => window.print();

  const handleWhatsApp = () => {
    const customerName = [form.bride_name, form.groom_name].filter(Boolean).join(' & ') || 'Customer';
    const lines = [
      `*INVOICE ${form.invoice_number || ''}*`,
      ``,
      `Dear ${customerName},`,
      ``,
      `Here is your invoice summary:`,
      ``,
      ...items.map((item, i) => `${i + 1}. ${item.name || 'Item'} - ${item.quantity || 0} x RM ${(item.unit_price || 0).toFixed(2)} = RM ${((item.quantity || 0) * (item.unit_price || 0)).toFixed(2)}`),
      ``,
      `*Grand Total: RM ${computed.grandTotal.toFixed(2)}*`,
      ...(computed.paidAmount > 0 ? [`Paid: RM ${computed.paidAmount.toFixed(2)}`] : []),
      ...(computed.outstandingBalance > 0 ? [`Outstanding: RM ${computed.outstandingBalance.toFixed(2)}`] : []),
      ``,
      `Due Date: ${form.due_date ? format(new Date(form.due_date), 'dd MMM yyyy') : 'N/A'}`,
      ``,
      `Thank you for choosing us!`,
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
  };

  const handleEmail = () => {
    const customerName = [form.bride_name, form.groom_name].filter(Boolean).join(' & ') || 'Customer';
    const subject = `Invoice ${form.invoice_number || ''}`;
    const body = `Dear ${customerName},\n\nPlease find your invoice details below:\n\nInvoice #: ${form.invoice_number || ''}\nInvoice Date: ${form.issued_date ? format(new Date(form.issued_date), 'dd MMM yyyy') : 'N/A'}\nDue Date: ${form.due_date ? format(new Date(form.due_date), 'dd MMM yyyy') : 'N/A'}\n\nGrand Total: RM ${computed.grandTotal.toFixed(2)}\n${computed.paidAmount > 0 ? `Paid: RM ${computed.paidAmount.toFixed(2)}\nOutstanding: RM ${computed.outstandingBalance.toFixed(2)}\n` : ''}\nThank you for choosing us.\n\nBest regards,`;
    window.location.href = `mailto:${form.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleDuplicate = () => {
    const data = buildSaveData('draft');
    setMoreMenuOpen(false);
    onDuplicate?.(data);
    onOpenChange(false);
  };

  const handleVoid = () => {
    setMoreMenuOpen(false);
    if (!editing) return;
    const data = buildSaveData('cancelled');
    setForm(data);
    onSubmit(data);
    onOpenChange(false);
    toast({ title: 'Invoice Voided', description: `Invoice ${form.invoice_number} has been voided.` });
  };

  const handleDelete = () => {
    setMoreMenuOpen(false);
    onDelete?.();
    onOpenChange(false);
  };

  const handleUploadDuitNow = async (file) => {
    if (!file) return;
    setUploadingDuitNow(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      handleFieldChange('duitnow_qr', file_url);
    } catch (err) {
      toast({ title: 'Upload failed', variant: 'destructive' });
    } finally {
      setUploadingDuitNow(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      {/* Top Action Bar */}
      <div className="no-print flex items-center justify-between px-5 py-2.5 border-b border-border bg-white shrink-0 gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)} className="gap-1.5 px-2 shrink-0">
            <X size={18} />
          </Button>
          <div className="h-5 w-px bg-border shrink-0" />
          <h2 className="text-[14px] font-semibold text-foreground truncate">
            {editing ? `Edit ${form.invoice_number || 'Invoice'}` : 'New Invoice'}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-center">
          <Button variant="outline" size="sm" onClick={handleSaveDraft} disabled={isPending} className="gap-1.5 h-8 text-[12px]">
            <Save size={14} /> Save Draft
          </Button>
          <Button variant="outline" size="sm" onClick={() => setFullscreenPreview(true)} className="gap-1.5 h-8 text-[12px]">
            <Eye size={14} /> Preview
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5 h-8 text-[12px]">
            <Download size={14} /> PDF
          </Button>
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5 h-8 text-[12px]">
            <Printer size={14} /> Print
          </Button>
          <div className="h-5 w-px bg-border mx-0.5" />
          <Button variant="outline" size="sm" onClick={handleWhatsApp} className="gap-1.5 h-8 text-[12px] text-green-600 border-green-200 hover:bg-green-50">
            <MessageCircle size={14} /> WhatsApp
          </Button>
          <Button variant="outline" size="sm" onClick={handleEmail} className="gap-1.5 h-8 text-[12px] text-blue-600 border-blue-200 hover:bg-blue-50">
            <Mail size={14} /> Email
          </Button>
          {editing && (
            <MoreMenu open={moreMenuOpen} setOpen={setMoreMenuOpen} onDuplicate={handleDuplicate} onVoid={handleVoid} onDelete={handleDelete} />
          )}
        </div>

        <Button onClick={handleSaveInvoice} disabled={isPending} className="gap-2 bg-gradient-to-r from-gold-dark to-gold hover:opacity-90 text-white px-5 h-9 font-semibold shadow-md rounded-lg shrink-0">
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Save Invoice
        </Button>
      </div>

      {/* Body: Split Layout */}
      {fullscreenPreview ? (
        <div className="flex-1 overflow-y-auto bg-gray-100 flex flex-col items-center py-6">
          <Button variant="outline" size="sm" onClick={() => setFullscreenPreview(false)} className="no-print self-start ml-6 mb-4 gap-1.5">
            <X size={14} /> Back to Edit
          </Button>
          <InvoicePreview form={form} items={items} computed={computed} />
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          <InvoiceEditorForm
            form={form} setForm={setForm}
            items={items} setItems={setItems}
            computed={computed}
            onUploadDuitNow={handleUploadDuitNow}
            uploadingDuitNow={uploadingDuitNow}
          />
          <div className="no-print hidden lg:block w-px bg-border shrink-0" />
          <div className="h-1/2 lg:h-full flex-1 overflow-y-auto bg-gray-100 p-6">
            <div className="mb-3 no-print">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Live A4 Preview</p>
            </div>
            <InvoicePreview form={form} items={items} computed={computed} />
          </div>
        </div>
      )}
    </div>
  );
}

function MoreMenu({ open, setOpen, onDuplicate, onVoid, onDelete }) {
  return (
    <div className="relative">
      <Button variant="outline" size="sm" onClick={() => setOpen(!open)} className="gap-1 h-8 text-[12px]">
        More <ChevronDown size={13} />
      </Button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 w-48 bg-white border border-border rounded-lg shadow-lg z-20 py-1">
            <button onClick={onDuplicate} className="w-full text-left px-3 py-2 text-[13px] hover:bg-gray-50 flex items-center gap-2 text-foreground">
              <Copy size={14} /> Duplicate Invoice
            </button>
            <button onClick={onVoid} className="w-full text-left px-3 py-2 text-[13px] hover:bg-gray-50 flex items-center gap-2 text-orange-600">
              <Ban size={14} /> Void Invoice
            </button>
            <div className="border-t border-border my-1" />
            <button onClick={onDelete} className="w-full text-left px-3 py-2 text-[13px] text-red-600 hover:bg-red-50 flex items-center gap-2">
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}