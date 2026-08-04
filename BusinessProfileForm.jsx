import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Upload, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const BRANDS = ['Sino Max', 'VL Bridal', 'Max Grand'];
const BUSINESS_TYPES = ['Sole Proprietorship', 'Partnership', 'Sdn Bhd (Sendirian Berhad)', 'Berhad', 'Limited Liability Partnership', 'Enterprise'];
const MALAYSIAN_STATES = ['Johor', 'Kedah', 'Kelantan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Pulau Pinang', 'Perak', 'Perlis', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu', 'W.P. Kuala Lumpur', 'W.P. Labuan', 'W.P. Putrajaya'];
const CURRENCIES = ['MYR', 'SGD', 'USD', 'CNY', 'EUR', 'GBP'];

export default function BusinessProfileForm({ open, onOpenChange, form, setForm, onSubmit, editing, isPending }) {
  const [uploading, setUploading] = useState(false);

  if (!open) return null;

  const handleFieldChange = (field, value) => setForm({ ...form, [field]: value });

  const handleLogoUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      handleFieldChange('logo_url', file_url);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onOpenChange(false)} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-[640px] mx-4 my-auto">
        <div className="bg-gradient-to-r from-gold-light/60 to-transparent px-6 py-4 flex items-center justify-between rounded-t-2xl border-b border-border">
          <h2 className="text-[18px] font-bold text-foreground">{editing ? 'Edit Business Profile' : 'New Business Profile'}</h2>
          <button onClick={() => onOpenChange(false)} className="p-1.5 rounded-lg text-muted-foreground hover:bg-gray-100 transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-5 space-y-5">
          {/* Company Identity */}
          <Section title="Company Identity">
            <FormField label="Company Logo">
              <div className="flex items-center gap-3">
                {form.logo_url ? (
                  <img src={form.logo_url} alt="logo" className="w-16 h-16 object-contain border border-border rounded-lg" />
                ) : (
                  <div className="w-16 h-16 border border-dashed border-border rounded-lg flex items-center justify-center text-muted-foreground text-[9px] text-center px-1">No logo</div>
                )}
                <label className="cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium px-3 py-1.5 rounded-md border border-border hover:bg-gray-50 transition-colors">
                    {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                    {form.logo_url ? 'Change' : 'Upload'} Logo
                  </span>
                  <input type="file" accept="image/*" className="hidden" onChange={e => handleLogoUpload(e.target.files?.[0])} />
                </label>
                {form.logo_url && (
                  <button type="button" onClick={() => handleFieldChange('logo_url', '')} className="text-[12px] text-red-500 hover:text-red-600">Remove</button>
                )}
              </div>
            </FormField>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <FormField label="Brand Name" required>
                <SelectField value={form.brand_name || ''} onChange={v => handleFieldChange('brand_name', v)} options={BRANDS} placeholder="Select brand" />
              </FormField>
              <FormField label="Company Name" required>
                <Input placeholder="e.g. VL Bridal Sdn Bhd" value={form.company_name || ''} onChange={e => handleFieldChange('company_name', e.target.value)} />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <FormField label="Business Registration No. (SSM)">
                <Input placeholder="e.g. 202401000123" value={form.business_registration_number || ''} onChange={e => handleFieldChange('business_registration_number', e.target.value)} />
              </FormField>
              <FormField label="Business Type">
                <SelectField value={form.business_type || ''} onChange={v => handleFieldChange('business_type', v)} options={BUSINESS_TYPES} placeholder="Select type" />
              </FormField>
            </div>
          </Section>

          {/* Business Address */}
          <Section title="Business Address">
            <div className="space-y-3">
              <FormField label="Address Line 1">
                <Input placeholder="No. & Street name" value={form.address_line_1 || ''} onChange={e => handleFieldChange('address_line_1', e.target.value)} />
              </FormField>
              <FormField label="Address Line 2">
                <Input placeholder="Building, unit, etc." value={form.address_line_2 || ''} onChange={e => handleFieldChange('address_line_2', e.target.value)} />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Postcode">
                  <Input placeholder="50000" value={form.postcode || ''} onChange={e => handleFieldChange('postcode', e.target.value)} />
                </FormField>
                <FormField label="City">
                  <Input placeholder="Kuala Lumpur" value={form.city || ''} onChange={e => handleFieldChange('city', e.target.value)} />
                </FormField>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="State">
                  <SelectField value={form.state || ''} onChange={v => handleFieldChange('state', v)} options={MALAYSIAN_STATES} placeholder="Select state" />
                </FormField>
                <FormField label="Country">
                  <Input placeholder="Malaysia" value={form.country || ''} onChange={e => handleFieldChange('country', e.target.value)} />
                </FormField>
              </div>
            </div>
          </Section>

          {/* Contact Information */}
          <Section title="Contact Information">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Phone Number">
                <Input placeholder="+60 3 1234 5678" value={form.phone || ''} onChange={e => handleFieldChange('phone', e.target.value)} />
              </FormField>
              <FormField label="Mobile Number">
                <Input placeholder="+60 12 345 6789" value={form.mobile_number || ''} onChange={e => handleFieldChange('mobile_number', e.target.value)} />
              </FormField>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <FormField label="Email">
                <Input type="email" placeholder="info@company.com" value={form.email || ''} onChange={e => handleFieldChange('email', e.target.value)} />
              </FormField>
              <FormField label="Website">
                <Input placeholder="www.company.com" value={form.website || ''} onChange={e => handleFieldChange('website', e.target.value)} />
              </FormField>
            </div>
          </Section>

          {/* Social Media */}
          <Section title="Social Media">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Facebook">
                <Input placeholder="facebook.com/company" value={form.facebook || ''} onChange={e => handleFieldChange('facebook', e.target.value)} />
              </FormField>
              <FormField label="Instagram">
                <Input placeholder="@company" value={form.instagram || ''} onChange={e => handleFieldChange('instagram', e.target.value)} />
              </FormField>
            </div>
            <div className="mt-3">
              <FormField label="TikTok">
                <Input placeholder="@company" value={form.tiktok || ''} onChange={e => handleFieldChange('tiktok', e.target.value)} />
              </FormField>
            </div>
          </Section>

          {/* Financial Details */}
          <Section title="Financial Details">
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Default Currency">
                <SelectField value={form.default_currency || 'MYR'} onChange={v => handleFieldChange('default_currency', v)} options={CURRENCIES} placeholder="Select currency" />
              </FormField>
              <FormField label="Tax Number">
                <Input placeholder="Optional" value={form.tax_number || ''} onChange={e => handleFieldChange('tax_number', e.target.value)} />
              </FormField>
            </div>
            <div className="mt-3">
              <FormField label="SST Number">
                <Input placeholder="Optional" value={form.sst_number || ''} onChange={e => handleFieldChange('sst_number', e.target.value)} />
              </FormField>
            </div>
          </Section>

          {/* Document Display Options */}
          <Section title="Document Display Options">
            <p className="text-[12px] text-muted-foreground mb-3">Choose what appears on all generated documents.</p>
            <div className="space-y-2.5">
              <ToggleRow label="Show Company Logo" checked={form.show_logo ?? true} onChange={v => handleFieldChange('show_logo', v)} />
              <ToggleRow label="Show Business Registration Number" checked={form.show_registration_number ?? true} onChange={v => handleFieldChange('show_registration_number', v)} />
              <ToggleRow label="Show Website" checked={form.show_website ?? true} onChange={v => handleFieldChange('show_website', v)} />
              <ToggleRow label="Show Social Media" checked={form.show_social_media ?? false} onChange={v => handleFieldChange('show_social_media', v)} />
            </div>
          </Section>
        </div>

        <div className="px-6 py-4 border-t border-border flex items-center justify-between rounded-b-2xl">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="text-muted-foreground rounded-lg">Cancel</Button>
          <Button onClick={onSubmit} disabled={isPending} className="gap-2 bg-gradient-to-r from-gold-dark to-gold hover:opacity-90 text-white rounded-lg px-6 font-semibold">
            {isPending && <Loader2 size={16} className="animate-spin" />}
            {editing ? 'Update Profile' : 'Create Profile'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <h3 className="text-[11px] font-semibold text-gold-dark uppercase tracking-wider mb-3 pb-1.5 border-b border-border">{title}</h3>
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

function SelectField({ value, onChange, options, placeholder }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value)}
      className="flex h-10 w-full rounded-lg border border-input bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <option value="">{placeholder}</option>
      {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
    </select>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-[13px] text-foreground">{label}</span>
      <button type="button" onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${checked ? 'bg-gold' : 'bg-gray-200'}`}>
        <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-[3px]'}`} />
      </button>
    </div>
  );
}