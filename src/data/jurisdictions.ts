export interface JurisdictionProfile {
  id: string;
  label: string;
  country: string;
  flag: string;
  defaultCurrency: string;
  defaultTaxRate: number;
  taxLabel: string;
  governingLawClause: string;
  disputeForum: string;
}

export const JURISDICTION_PROFILES: JurisdictionProfile[] = [
  {
    id: 'Kenya',
    label: 'Kenya (Laws of the Republic of Kenya)',
    country: 'Kenya',
    flag: '🇰🇪',
    defaultCurrency: 'KES',
    defaultTaxRate: 16,
    taxLabel: 'VAT (16%)',
    governingLawClause:
      'Laws of the Republic of Kenya (including the Law of Contract Act, Cap. 23)',
    disputeForum:
      'good-faith negotiation for fourteen (14) days, failing which the dispute shall be referred to mediation or arbitration under the Arbitration Act (Kenya) seated in Nairobi',
  },
  {
    id: 'United States',
    label: 'United States (Delaware / Federal Commercial Law)',
    country: 'United States',
    flag: '🇺🇸',
    defaultCurrency: 'USD',
    defaultTaxRate: 0,
    taxLabel: 'Sales Tax',
    governingLawClause:
      'laws of the State of Delaware and applicable United States federal law, without regard to conflict-of-law rules',
    disputeForum:
      'good-faith negotiation, followed by binding commercial arbitration administered in accordance with the Commercial Arbitration Rules of the American Arbitration Association (AAA)',
  },
  {
    id: 'United Kingdom',
    label: 'United Kingdom (Laws of England & Wales)',
    country: 'United Kingdom',
    flag: '🇬🇧',
    defaultCurrency: 'GBP',
    defaultTaxRate: 20,
    taxLabel: 'VAT (20%)',
    governingLawClause:
      'laws of England and Wales, and the parties irrevocably submit to the exclusive jurisdiction of the courts of England and Wales',
    disputeForum:
      'amicable negotiation for fourteen (14) days, failing which either party may refer the matter to mediation under CEDR rules or the courts of England and Wales',
  },
  {
    id: 'Nigeria',
    label: 'Nigeria (Federal Republic of Nigeria)',
    country: 'Nigeria',
    flag: '🇳🇬',
    defaultCurrency: 'NGN',
    defaultTaxRate: 7.5,
    taxLabel: 'VAT (7.5%)',
    governingLawClause:
      'laws of the Federal Republic of Nigeria',
    disputeForum:
      'good-faith settlement discussions, failing which the dispute shall be resolved by arbitration seated in Lagos in accordance with the Arbitration and Mediation Act (Nigeria)',
  },
  {
    id: 'South Africa',
    label: 'South Africa (Republic of South Africa)',
    country: 'South Africa',
    flag: '🇿🇦',
    defaultCurrency: 'ZAR',
    defaultTaxRate: 15,
    taxLabel: 'VAT (15%)',
    governingLawClause:
      'laws of the Republic of South Africa (including applicable provisions of the Electronic Communications and Transactions Act)',
    disputeForum:
      'confidential mediation, failing which arbitration administered under the Arbitration Foundation of Southern Africa (AFSA) rules in Johannesburg',
  },
  {
    id: 'Uganda',
    label: 'Uganda (Laws of the Republic of Uganda)',
    country: 'Uganda',
    flag: '🇺🇬',
    defaultCurrency: 'UGX',
    defaultTaxRate: 18,
    taxLabel: 'VAT (18%)',
    governingLawClause:
      'laws of the Republic of Uganda (including the Contracts Act, 2010)',
    disputeForum:
      'good-faith negotiation for fourteen (14) days, failing which the dispute shall be submitted to arbitration in Kampala under the Arbitration and Conciliation Act (Uganda)',
  },
  {
    id: 'Tanzania',
    label: 'Tanzania (United Republic of Tanzania)',
    country: 'Tanzania',
    flag: '🇹🇿',
    defaultCurrency: 'TZS',
    defaultTaxRate: 18,
    taxLabel: 'VAT (18%)',
    governingLawClause:
      'laws of the United Republic of Tanzania (including the Law of Contract Act, Cap. 345)',
    disputeForum:
      'amicable negotiation followed by arbitration in Dar es Salaam pursuant to the Arbitration Act (Tanzania)',
  },
  {
    id: 'United Arab Emirates',
    label: 'UAE (DIFC / UAE Federal Commercial Law)',
    country: 'United Arab Emirates',
    flag: '🇦🇪',
    defaultCurrency: 'AED',
    defaultTaxRate: 5,
    taxLabel: 'VAT (5%)',
    governingLawClause:
      'applicable federal laws of the United Arab Emirates and, where elected by the parties, the laws of the Dubai International Financial Centre (DIFC)',
    disputeForum:
      'good-faith executive mediation, failing which binding arbitration seated in Dubai under the rules of the Dubai International Arbitration Centre (DIAC)',
  },
  {
    id: 'India',
    label: 'India (Indian Contract Act, 1872)',
    country: 'India',
    flag: '🇮🇳',
    defaultCurrency: 'INR',
    defaultTaxRate: 18,
    taxLabel: 'GST (18%)',
    governingLawClause:
      'laws of the Republic of India, including the Indian Contract Act, 1872 and the Information Technology Act, 2000',
    disputeForum:
      'mutual consultation for fifteen (15) days, failing which binding arbitration in accordance with the Arbitration and Conciliation Act, 1996',
  },
  {
    id: 'Canada',
    label: 'Canada (Province of Ontario & Federal Laws)',
    country: 'Canada',
    flag: '🇨🇦',
    defaultCurrency: 'CAD',
    defaultTaxRate: 13,
    taxLabel: 'HST (13%)',
    governingLawClause:
      'laws of the Province of Ontario and the federal laws of Canada applicable therein',
    disputeForum:
      'good-faith negotiation, followed by mediation or the courts of competent jurisdiction in Ontario, Canada',
  },
  {
    id: 'Australia',
    label: 'Australia (New South Wales & Commonwealth Law)',
    country: 'Australia',
    flag: '🇦🇺',
    defaultCurrency: 'AUD',
    defaultTaxRate: 10,
    taxLabel: 'GST (10%)',
    governingLawClause:
      'laws in force in New South Wales and the Commonwealth of Australia',
    disputeForum:
      'structured negotiation and mediation under the Resolution Institute rules prior to initiating proceedings in the courts of New South Wales',
  },
  {
    id: 'European Union',
    label: 'European Union (EU Commercial & GDPR Standards)',
    country: 'European Union',
    flag: '🇪🇺',
    defaultCurrency: 'EUR',
    defaultTaxRate: 19,
    taxLabel: 'VAT (19%)',
    governingLawClause:
      'applicable European Union commercial directives, Regulation (EU) 2016/679 (GDPR) data protection standards, and the laws of the Member State where the Provider is established',
    disputeForum:
      'good-faith mediation, failing which the competent commercial courts of the applicable EU Member State',
  },
];

export function matchJurisdictionProfile(input: string | undefined): JurisdictionProfile | undefined {
  if (!input) return undefined;
  const q = input.trim().toLowerCase();
  return JURISDICTION_PROFILES.find(
    (p) =>
      p.id.toLowerCase() === q ||
      p.country.toLowerCase() === q ||
      p.label.toLowerCase() === q ||
      q.includes(p.country.toLowerCase()) ||
      (p.id === 'United Arab Emirates' && q.includes('uae')) ||
      (p.id === 'United States' && (q.includes('usa') || q.includes('california') || q.includes('delaware'))) ||
      (p.id === 'United Kingdom' && (q.includes('london') || q.includes('uk') || q.includes('england'))) ||
      (p.id === 'European Union' && (q.includes('eu') || q.includes('germany') || q.includes('france')))
  );
}

export function buildGoverningLawText(jurisdictionInput: string | undefined): string {
  const profile = matchJurisdictionProfile(jurisdictionInput);
  if (profile) {
    return `This Agreement shall be governed by and construed in accordance with the ${profile.governingLawClause}. In the event of any dispute arising out of or relating to this Agreement, the Parties agree to attempt ${profile.disputeForum}.`;
  }
  const j = jurisdictionInput?.trim() || '[Jurisdiction]';
  return `This Agreement shall be governed by and construed in accordance with the laws of ${j}, without regard to conflict-of-law principles. The Parties agree to attempt good-faith negotiation for at least fourteen (14) days before initiating formal mediation or court proceedings in ${j}.`;
}
