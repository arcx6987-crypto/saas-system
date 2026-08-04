import { useState, useMemo, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Save, Eye, Download, Printer, MessageCircle, Mail, ChevronDown, Copy, Receipt, Trash2, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useCompanyProfiles } from '@/hooks/useCompanyProfiles';
import { format } from 'date-fns';
import QuotationEditorForm, { TERMS_TEMPLATES } from '@/components/quotations/QuotationEditorForm';
import QuotationPreview from '@/components/quotations/QuotationPreview';

export default function QuotationFormDialog({ open, onOpenChange, form, setForm, onSubmit, onDuplicate, onDelete, onConvertToInvoice, editing, isPending }) {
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
          terms_conditions: f.terms_conditions || TERMS_TEMPLATES['Standard'],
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
    const depositPercent = Number(form.deposit_percentage) || 0;
    const depositAmount = grandTotal * (depositPercent / 100);
    const remainingBalance = grandTotal - depositAmount;
    return { subtotal, discountPercent, discountAmount, sstPercent, sstAmount, grandTotal, depositPercent, depositAmount, remainingBalance };
  }, [items, form.discount, form.tax, form.deposit_percentage]);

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
      total_amount: Number(computed.grandTotal) || 0,
      deposit_percentage: Number(form.deposit_percentage) || 0,
      balance_due: Number(computed.remainingBalance) || 0,
      status,
    };
  };

  const handleSaveDraft = () => {
    const data = buildSaveData('draft');
    setForm(data);
    onSubmit(data);
  };

  const handleSaveQuotation = () => {
    const status = form.status || 'sent';
    const data = buildSaveData(status);
    setForm(data);
    onSubmit(data);
  };

  const handlePrint = () => window.print();

  const handleWhatsApp = () => {
    const customerName = [form.bride_name, form.groom_name].filter(Boolean).join(' & ') || 'Customer';
    const lines = [
      `*QUOTATION ${form.quotation_number || ''}*`,
      ``,
      `Dear ${customerName},`,
      ``,
      `Here is your quotation summary:`,
      ``,
      ...items.map((item, i) => `${i + 1}. ${item.name || 'Item'} - ${item.quantity || 0} x RM ${(item.unit_price || 0).toFixed(2)} = RM ${((item.quantity || 0) * (item.unit_price || 0)).toFixed(2)}`),
      ``,
      `*Grand Total: RM ${computed.grandTotal.toFixed(2)}*`,
      ...(Number(form.deposit_percentage) > 0 ? [`Deposit (${form.deposit_percentage}%): RM ${computed.depositAmount.toFixed(2)}`] : []),
      ...(Number(form.deposit_percentage) > 0 ? [`Remaining: RM ${computed.remainingBalance.toFixed(2)}`] : []),
      ``,
      `Valid Until: ${form.valid_until ? format(new Date(form.valid_until), 'dd MMM yyyy') : 'N/A'}`,
      ``,
      `Thank you for choosing us!`,
    ];
    window.open(`https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`, '_blank');
  };

  const handleEmail = () => {
    const customerName = [form.bride_name, form.groom_name].filter(Boolean).join(' & ') || 'Customer';
    const subject = `Quotation ${form.quotation_number || ''}`;
    const body = `Dear ${customerName},\n\nPlease find your quotation details below:\n\nQuotation #: ${form.quotation_number || ''}\nQuotation Date: ${form.issued_date ? format(new Date(form.issued_date), 'dd MMM yyyy') : 'N/A'}\nValid Until: ${form.valid_until ? format(new Date(form.valid_until), 'dd MMM yyyy') : 'N/A'}\n\nGrand Total: RM ${computed.grandTotal.toFixed(2)}\n${Number(form.deposit_percentage) > 0 ? `Deposit (${form.deposit_percentage}%): RM ${computed.depositAmount.toFixed(2)}\nRemaining Balance: RM ${computed.remainingBalance.toFixed(2)}\n` : ''}\nThank you for choosing us.\n\nBest regards,`;
    window.location.href = `mailto:${form.email || ''}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleDuplicate = () => {
    const data = buildSaveData('draft');
    setMoreMenuOpen(false);
    onDuplicate?.(data);
    onOpenChange(false);
  };

  const handleConvertToInvoice = () => {
    setMoreMenuOpen(false);
    const data = buildSaveData(form.status || 'sent');
    onConvertToInvoice?.(data);
    onOpenChange(false);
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
            {editing ? `Edit ${form.quotation_number || 'Quotation'}` : 'New Quotation'}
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
            <MoreMenu open={moreMenuOpen} setOpen={setMoreMenuOpen} onDuplicate={handleDuplicate} onConvertToInvoice={handleConvertToInvoice} onDelete={handleDelete} />
          )}
        </div>

        <Button onClick={handleSaveQuotation} disabled={isPending} className="gap-2 bg-gradient-to-r from-gold-dark to-gold hover:opacity-90 text-white px-5 h-9 font-semibold shadow-md rounded-lg shrink-0">
          {isPending ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
          Save Quotation
        </Button>
      </div>

      {/* Body: Split Layout */}
      {fullscreenPreview ? (
        <div className="flex-1 overflow-y-auto bg-gray-100 flex flex-col items-center py-6">
          <Button variant="outline" size="sm" onClick={() => setFullscreenPreview(false)} className="no-print self-start ml-6 mb-4 gap-1.5">
            <X size={14} /> Back to Edit
          </Button>
          <QuotationPreview form={form} items={items} computed={computed} />
        </div>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          <QuotationEditorForm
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
            <QuotationPreview form={form} items={items} computed={computed} />
          </div>
        </div>
      )}
    </div>
  );
}

function MoreMenu({ open, setOpen, onDuplicate, onConvertToInvoice, onDelete }) {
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
              <Copy size={14} /> Duplicate Quotation
            </button>
            <button onClick={onConvertToInvoice} className="w-full text-left px-3 py-2 text-[13px] hover:bg-gray-50 flex items-center gap-2 text-foreground">
              <Receipt size={14} /> Convert to Invoice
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