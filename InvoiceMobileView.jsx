import { format } from 'date-fns';

const STATUS_LABELS = {
  draft: 'DRAFT',
  unpaid: 'UNPAID',
  partially_paid: 'PARTIALLY PAID',
  paid: 'PAID',
  overdue: 'OVERDUE',
  cancelled: 'CANCELLED',
};

export default function InvoiceMobileView({ form, items, computed, brand }) {
  const c = computed;
  const fmtMoney = (n) => `RM ${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const fmtDate = (d) => d ? format(new Date(d), 'dd MMM yyyy') : '—';
  const customerName = [form.bride_name, form.groom_name].filter(Boolean).join(' & ') || form.client_name || '—';

  return (
    <div className="md:hidden no-print bg-white">
      <div className="p-5 space-y-4">
        {/* Company Header */}
        <div className="border-b-2 border-gold pb-3">
          <div className="flex items-center gap-2 mb-2">
            {brand.show_logo && brand.logo_url && (
              <img src={brand.logo_url} alt="logo" className="w-10 h-10 object-contain" />
            )}
            <div>
              <h2 className="font-heading text-[14px] font-bold text-gray-900">{brand.company}</h2>
              {brand.show_registration_number && brand.business_registration_number && (
                <p className="text-[9px] text-gray-500">SSM: {brand.business_registration_number}</p>
              )}
            </div>
          </div>
          {brand.address && <p className="text-[10px] text-gray-500 leading-tight">{brand.address}</p>}
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1">
            {brand.phone && <p className="text-[10px] text-gray-500">Tel: {brand.phone}</p>}
            {brand.mobile_number && <p className="text-[10px] text-gray-500">HP: {brand.mobile_number}</p>}
            {brand.email && <p className="text-[10px] text-gray-500">{brand.email}</p>}
          </div>
        </div>

        {/* Title */}
        <div className="text-center">
          <h1 className="font-heading text-[28px] font-bold text-gold leading-none">INVOICE</h1>
          <p className="text-[11px] text-gray-500 mt-1">{form.invoice_number || '—'}</p>
          <span className="inline-block mt-2 text-[9px] font-semibold px-2 py-0.5 rounded-full bg-gold-light text-gold-dark border border-gold/30">
            {STATUS_LABELS[form.status] || 'DRAFT'}
          </span>
        </div>

        {/* Customer Info */}
        <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
          <p className="text-[9px] font-semibold text-gold-dark uppercase tracking-wider mb-1.5">Bill To</p>
          <p className="text-[13px] font-bold text-gray-900">{customerName}</p>
          {form.contact_number && <p className="text-[10px] text-gray-600 mt-0.5">{form.contact_number}</p>}
          {form.email && <p className="text-[10px] text-gray-600">{form.email}</p>}
          {form.wedding_date && <p className="text-[10px] text-gray-600 mt-1">Wedding: {fmtDate(form.wedding_date)}</p>}
          {form.venue && <p className="text-[10px] text-gray-600">{form.venue}</p>}
        </div>

        {/* Document Info */}
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
            <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider">Invoice Date</p>
            <p className="text-[11px] text-gray-900">{fmtDate(form.issued_date)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
            <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider">Due Date</p>
            <p className="text-[11px] text-gray-900">{fmtDate(form.due_date)}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
            <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider">Manager</p>
            <p className="text-[11px] text-gray-900">{form.salesperson || '—'}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-100">
            <p className="text-[8px] font-semibold text-gold-dark uppercase tracking-wider">Event Type</p>
            <p className="text-[11px] text-gray-900">{form.event_type || '—'}</p>
          </div>
        </div>

        {form.linked_docs && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg px-3 py-2">
            <span className="text-[9px] font-semibold text-purple-700 uppercase tracking-wider">Converted From: </span>
            <span className="text-[11px] font-bold text-purple-700">{form.linked_docs}</span>
          </div>
        )}

        {/* Items as Cards */}
        <div>
          <p className="text-[10px] font-semibold text-gold-dark uppercase tracking-wider mb-2">Package & Services</p>
          {items.length === 0 ? (
            <p className="text-[12px] text-gray-400 text-center py-4 border border-dashed border-gray-200 rounded-lg">No items</p>
          ) : items.map((item, idx) => (
            <div key={idx} className="bg-gray-50 rounded-lg p-3 mb-2 border border-gray-100">
              <div className="flex justify-between items-start mb-1">
                <p className="text-[12px] font-medium text-gray-900 flex-1">{item.name || '—'}</p>
                <p className="text-[12px] font-bold text-gray-900 ml-2">{fmtMoney((item.quantity || 0) * (item.unit_price || 0))}</p>
              </div>
              {item.description && <p className="text-[10px] text-gray-600 mb-1.5">{item.description}</p>}
              <div className="flex justify-between text-[10px] text-gray-500">
                <span>Qty: {item.quantity || 0}</span>
                <span>Unit: {fmtMoney(item.unit_price)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="bg-gold-light/30 rounded-lg p-3 border border-gold/20">
          <p className="text-[10px] font-semibold text-gold-dark uppercase tracking-wider mb-2">Payment Summary</p>
          <div className="space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-600">Subtotal</span>
              <span className="text-gray-900">{fmtMoney(c.subtotal)}</span>
            </div>
            {Number(form.discount) > 0 && (
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-600">Discount ({form.discount}%)</span>
                <span className="text-gray-900">-{fmtMoney(c.discountAmount)}</span>
              </div>
            )}
            {Number(form.tax) > 0 && (
              <div className="flex justify-between text-[11px]">
                <span className="text-gray-600">SST ({form.tax}%)</span>
                <span className="text-gray-900">{fmtMoney(c.sstAmount)}</span>
              </div>
            )}
            <div className="flex justify-between bg-gold-light rounded px-2 py-1 mt-1">
              <span className="text-[12px] font-bold text-gold-dark">Grand Total</span>
              <span className="text-[12px] font-bold text-gold-dark">{fmtMoney(c.grandTotal)}</span>
            </div>
            {Number(form.paid_amount) > 0 && (
              <>
                <div className="flex justify-between text-[11px] mt-1">
                  <span className="text-gray-600">Paid Amount</span>
                  <span className="text-gray-900">-{fmtMoney(c.paidAmount)}</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-gray-600">Outstanding</span>
                  <span className="text-gray-900 font-medium">{fmtMoney(c.outstandingBalance)}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Payment Info */}
        {(form.bank_name || form.account_name || form.account_number || form.duitnow_qr) && (
          <div className="border border-gold/20 rounded-lg p-3">
            <p className="text-[10px] font-semibold text-gold-dark uppercase tracking-wider mb-2">Payment Information</p>
            <div className="flex justify-between items-start">
              <div className="space-y-0.5">
                {form.bank_name && <p className="text-[10px] text-gray-700">Bank: {form.bank_name}</p>}
                {form.account_name && <p className="text-[10px] text-gray-700">Account: {form.account_name}</p>}
                {form.account_number && <p className="text-[10px] text-gray-700">No: {form.account_number}</p>}
              </div>
              {form.duitnow_qr && (
                <img src={form.duitnow_qr} alt="DuitNow QR" className="w-16 h-16 object-contain" />
              )}
            </div>
          </div>
        )}

        {/* Terms */}
        {form.terms_conditions && (
          <div>
            <p className="text-[10px] font-semibold text-gold-dark uppercase tracking-wider mb-1.5">Terms & Conditions</p>
            <p className="text-[10px] text-gray-600 whitespace-pre-line leading-relaxed">{form.terms_conditions}</p>
          </div>
        )}

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-4 pt-4">
          <div className="text-center">
            <div className="border-t border-gray-300 pt-1 mt-12">
              <p className="text-[10px] text-gray-600">Customer</p>
            </div>
          </div>
          <div className="text-center">
            <div className="border-t border-gray-300 pt-1 mt-12">
              <p className="text-[10px] text-gray-600">Prepared By</p>
              <p className="text-[8px] text-gray-400">{form.salesperson || brand.company || 'Manager'}</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-gold text-center">
          <p className="text-[9px] text-gray-400">Thank you for choosing {brand.company || 'us'}.</p>
          <p className="text-[9px] text-gray-400">Payment due by {fmtDate(form.due_date)}</p>
        </div>
      </div>
    </div>
  );
}