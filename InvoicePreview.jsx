import { format } from 'date-fns';
import { useCompanyProfiles } from '@/hooks/useCompanyProfiles';
import InvoiceMobileView from '@/components/invoices/InvoiceMobileView';

const STATUS_LABELS = {
  draft: 'DRAFT',
  unpaid: 'UNPAID',
  partially_paid: 'PARTIALLY PAID',
  paid: 'PAID',
  overdue: 'OVERDUE',
  cancelled: 'CANCELLED',
};

export default function InvoicePreview({ form, items, computed }) {
  const { lookup } = useCompanyProfiles();
  const brand = lookup(form.logo_brand);

  const lineItems = items && items.length >= 0 ? items : (() => {
    try { return JSON.parse(form.line_items || '[]'); } catch { return []; }
  })();

  const c = computed || (() => {
    const subtotal = lineItems.reduce((s, i) => s + ((Number(i.quantity) || 0) * (Number(i.unit_price) || 0)), 0);
    const discountAmount = subtotal * ((Number(form.discount) || 0) / 100);
    const sstAmount = (subtotal - discountAmount) * ((Number(form.tax) || 0) / 100);
    const grandTotal = subtotal - discountAmount + sstAmount;
    const paidAmount = Number(form.paid_amount) || 0;
    return { subtotal, discountAmount, sstAmount, grandTotal, paidAmount, outstandingBalance: grandTotal - paidAmount };
  })();

  const fmtMoney = (n) => `RM ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtDate = (d) => d ? format(new Date(d), 'dd MMM yyyy') : '—';
  const customerName = [form.bride_name, form.groom_name].filter(Boolean).join(' & ') || form.client_name || '—';

  return (
    <>
    <div className="invoice-printable hidden md:block bg-white mx-auto shadow-xl" style={{ width: '100%', maxWidth: '620px', minHeight: '877px' }}>
      <div className="p-8">
        {/* Header */}
        <div className="avoid-break flex items-start justify-between pb-5 mb-5 border-b-2 border-gold">
          <div className="flex items-center gap-3">
            {brand.show_logo && brand.logo_url && (
              <img src={brand.logo_url} alt="logo" className="w-14 h-14 object-contain shrink-0" />
            )}
            <div>
              <h2 className="font-heading text-[16px] font-bold text-gray-900 leading-tight">{brand.company}</h2>
              {brand.show_registration_number && brand.business_registration_number && (
                <p className="text-[9px] text-gray-500 mt-0.5">SSM: {brand.business_registration_number}</p>
              )}
              {brand.address && <p className="text-[9px] text-gray-500 max-w-[180px] leading-tight mt-0.5">{brand.address}</p>}
              <div className="flex gap-2">
                {brand.phone && <p className="text-[9px] text-gray-500">Tel: {brand.phone}</p>}
                {brand.mobile_number && <p className="text-[9px] text-gray-500">HP: {brand.mobile_number}</p>}
              </div>
              <div className="flex gap-2">
                {brand.email && <p className="text-[9px] text-gray-500">{brand.email}</p>}
                {brand.show_website && brand.website && <p className="text-[9px] text-gray-500">{brand.website}</p>}
              </div>
              {brand.show_social_media && (brand.facebook || brand.instagram || brand.tiktok) && (
                <div className="flex gap-2 mt-0.5">
                  {brand.facebook && <p className="text-[9px] text-gray-500">FB: {brand.facebook}</p>}
                  {brand.instagram && <p className="text-[9px] text-gray-500">IG: {brand.instagram}</p>}
                  {brand.tiktok && <p className="text-[9px] text-gray-500">TikTok: {brand.tiktok}</p>}
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <h1 className="font-heading text-[36px] font-bold text-gold leading-none tracking-tight">INVOICE</h1>
            <p className="text-[10px] text-gray-500 mt-1">{form.invoice_number || '—'}</p>
            <span className="inline-block mt-2 text-[8px] font-semibold px-2 py-0.5 rounded-full bg-gold-light text-gold-dark border border-gold/30">
              {STATUS_LABELS[form.status] || 'DRAFT'}
            </span>
          </div>
        </div>

        {/* Customer + Invoice Info */}
        <div className="avoid-break grid grid-cols-2 gap-3 mb-5">
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider mb-1.5">Bill To</p>
            <p className="text-[12px] font-bold text-gray-900">{customerName}</p>
            {form.contact_number && <p className="text-[9px] text-gray-600 mt-0.5">{form.contact_number}</p>}
            {form.email && <p className="text-[9px] text-gray-600">{form.email}</p>}
            {form.wedding_date && (
              <p className="text-[9px] text-gray-600 mt-1">
                <span className="font-medium">Wedding:</span> {fmtDate(form.wedding_date)}
              </p>
            )}
            {form.venue && <p className="text-[9px] text-gray-600">{form.venue}</p>}
            {form.event_type && <p className="text-[9px] text-gray-600">{form.event_type}</p>}
          </div>
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider">Invoice Date</p>
                <p className="text-[10px] text-gray-900">{fmtDate(form.issued_date)}</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider">Due Date</p>
                <p className="text-[10px] text-gray-900">{fmtDate(form.due_date)}</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider">Manager</p>
                <p className="text-[10px] text-gray-900">{form.salesperson || '—'}</p>
              </div>
              <div>
                <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider">Event Type</p>
                <p className="text-[10px] text-gray-900">{form.event_type || '—'}</p>
              </div>
            </div>
            {form.linked_docs && (
              <div className="mt-2 pt-2 border-t border-gray-200">
                <p className="text-[8px] font-semibold text-purple-600 uppercase tracking-wider">Converted From</p>
                <p className="text-[10px] font-bold text-purple-700">{form.linked_docs}</p>
              </div>
            )}
          </div>
        </div>

        {/* Items Table */}
        <table className="w-full mb-4">
          <thead>
            <tr className="bg-gold text-white">
              <th className="text-left px-2 py-1.5 text-[8px] font-semibold uppercase">#</th>
              <th className="text-left px-2 py-1.5 text-[8px] font-semibold uppercase">Package / Service</th>
              <th className="text-left px-2 py-1.5 text-[8px] font-semibold uppercase">Description</th>
              <th className="text-center px-2 py-1.5 text-[8px] font-semibold uppercase">Qty</th>
              <th className="text-right px-2 py-1.5 text-[8px] font-semibold uppercase">Unit Price</th>
              <th className="text-right px-2 py-1.5 text-[8px] font-semibold uppercase">Amount</th>
            </tr>
          </thead>
          <tbody>
            {lineItems.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-4 text-[10px] text-gray-400 border-b border-gray-100">No items</td></tr>
            ) : lineItems.map((item, idx) => (
              <tr key={idx} className="border-b border-gray-100">
                <td className="px-2 py-1.5 text-[10px] text-gray-600">{idx + 1}</td>
                <td className="px-2 py-1.5 text-[10px] font-medium text-gray-900">{item.name || '—'}</td>
                <td className="px-2 py-1.5 text-[10px] text-gray-600">{item.description || '—'}</td>
                <td className="px-2 py-1.5 text-[10px] text-gray-600 text-center">{item.quantity || 0}</td>
                <td className="px-2 py-1.5 text-[10px] text-gray-600 text-right">{fmtMoney(item.unit_price)}</td>
                <td className="px-2 py-1.5 text-[10px] font-medium text-gray-900 text-right">{fmtMoney((item.quantity || 0) * (item.unit_price || 0))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Payment Summary */}
        <div className="avoid-break flex justify-end mb-5">
          <div className="w-[240px] space-y-1">
            <div className="flex justify-between text-[10px]">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-900">{fmtMoney(c.subtotal)}</span>
            </div>
            {Number(form.discount) > 0 && (
              <div className="flex justify-between text-[10px]">
                <span className="text-gray-600">Discount ({form.discount}%)</span>
                <span className="text-gray-900">-{fmtMoney(c.discountAmount)}</span>
              </div>
            )}
            {Number(form.tax) > 0 && (
              <div className="flex justify-between text-[10px]">
                <span className="text-gray-600">SST ({form.tax}%)</span>
                <span className="text-gray-900">{fmtMoney(c.sstAmount)}</span>
              </div>
            )}
            <div className="flex justify-between bg-gold-light rounded px-2 py-1 mt-1">
              <span className="text-[11px] font-bold text-gold-dark">Grand Total</span>
              <span className="text-[11px] font-bold text-gold-dark">{fmtMoney(c.grandTotal)}</span>
            </div>
            {Number(form.paid_amount) > 0 && (
              <>
                <div className="flex justify-between text-[10px] mt-1">
                  <span className="text-gray-600">Paid Amount</span>
                  <span className="text-gray-900">-{fmtMoney(c.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span className="text-gray-600">Outstanding Balance</span>
                  <span className="text-gray-900 font-medium">{fmtMoney(c.outstandingBalance)}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Payment Details */}
        {(form.bank_name || form.account_name || form.account_number || form.duitnow_qr || form.payment_reference) && (
          <div className="avoid-break mb-5 border border-gold/20 rounded-lg p-3">
            <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider mb-2">Payment Information</p>
            <div className="flex justify-between items-start">
              <div className="space-y-0.5">
                {form.bank_name && <p className="text-[9px] text-gray-700"><span className="font-medium">Bank:</span> {form.bank_name}</p>}
                {form.account_name && <p className="text-[9px] text-gray-700"><span className="font-medium">Account Name:</span> {form.account_name}</p>}
                {form.account_number && <p className="text-[9px] text-gray-700"><span className="font-medium">Account No:</span> {form.account_number}</p>}
                {form.payment_reference && <p className="text-[9px] text-gray-700"><span className="font-medium">Ref:</span> {form.payment_reference}</p>}
              </div>
              {form.duitnow_qr && (
                <div className="text-center">
                  <img src={form.duitnow_qr} alt="DuitNow QR" className="w-16 h-16 object-contain" />
                  <p className="text-[8px] text-gray-500 mt-0.5">DuitNow QR</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Terms & Conditions */}
        {form.terms_conditions && (
          <div className="avoid-break mb-5">
            <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider mb-1.5">Terms & Conditions</p>
            <p className="text-[9px] text-gray-600 whitespace-pre-line leading-relaxed">{form.terms_conditions}</p>
          </div>
        )}

        {/* Signatures */}
        <div className="avoid-break grid grid-cols-2 gap-8 mt-8 pt-4">
          <div className="text-center">
            <div className="border-t border-gray-300 pt-1 mt-8">
              <p className="text-[9px] text-gray-600">Customer Signature</p>
              <p className="text-[8px] text-gray-400 mt-0.5">Name & Date</p>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-gray-300 pt-1 mt-8">
              <p className="text-[9px] text-gray-600">Prepared By</p>
              <p className="text-[8px] text-gray-400 mt-0.5">{form.salesperson || brand.company || 'Manager'}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="avoid-break mt-6 pt-4 border-t border-gold text-center">
          <p className="text-[8px] text-gray-400">Thank you for choosing {brand.company || 'us'} for your special day.</p>
          <p className="text-[8px] text-gray-400 mt-0.5">Payment is due by {fmtDate(form.due_date)}.</p>
        </div>
      </div>
      {/* Print Footer */}
      <div className="print-footer">
        <span>Generated by APPMYS</span>
        <span>{format(new Date(), 'dd MMM yyyy HH:mm')}</span>
        {brand.show_website && brand.website && <span>{brand.website}</span>}
      </div>
    </div>
    <InvoiceMobileView form={form} items={lineItems} computed={c} brand={brand} />
    </>
  );
}