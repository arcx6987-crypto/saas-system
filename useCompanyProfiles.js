import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const FALLBACK = {
  company: '', address: '', phone: '', email: '', website: '', logo_url: '',
  business_registration_number: '', business_type: '',
  address_line_1: '', address_line_2: '', postcode: '', city: '', state: '', country: '',
  mobile_number: '', facebook: '', instagram: '', tiktok: '',
  default_currency: 'MYR', tax_number: '', sst_number: '',
  show_logo: true, show_registration_number: true, show_website: true, show_social_media: false,
};

function buildFullAddress(p) {
  const lines = [p.address_line_1, p.address_line_2].filter(Boolean);
  const cityLine = [p.postcode, p.city].filter(Boolean).join(' ');
  const stateCountry = [p.state, p.country].filter(Boolean).join(', ');
  const parts = [...lines, cityLine, stateCountry].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : (p.address || '');
}

export function useCompanyProfiles() {
  const { data: profiles = [] } = useQuery({
    queryKey: ['company-profiles'],
    queryFn: () => base44.entities.CompanyProfile.list(),
  });

  const lookup = (brandName) => {
    const p = profiles.find(p => p.brand_name === brandName) || profiles[0];
    if (!p) return { ...FALLBACK, company: brandName || '', full_address: '' };
    return {
      company: p.company_name || '',
      address: buildFullAddress(p),
      full_address: buildFullAddress(p),
      phone: p.phone || '',
      email: p.email || '',
      website: p.website || '',
      logo_url: p.logo_url || '',
      business_registration_number: p.business_registration_number || '',
      business_type: p.business_type || '',
      mobile_number: p.mobile_number || '',
      facebook: p.facebook || '',
      instagram: p.instagram || '',
      tiktok: p.tiktok || '',
      default_currency: p.default_currency || 'MYR',
      tax_number: p.tax_number || '',
      sst_number: p.sst_number || '',
      show_logo: p.show_logo ?? true,
      show_registration_number: p.show_registration_number ?? true,
      show_website: p.show_website ?? true,
      show_social_media: p.show_social_media ?? false,
    };
  };

  return { profiles, lookup, buildFullAddress };
}