import { formatCurrencyAmount } from './currencies';
import { buildGoverningLawText } from './jurisdictions';

export type TemplateCategory =
  | 'Freelance & Tech'
  | 'Business & Finance'
  | 'Real Estate & Assets'
  | 'Creative & Events';

export type FieldType = 'text' | 'textarea' | 'date' | 'number' | 'select' | 'currency-fee';

export interface TemplateField {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  defaultValue: string;
  options?: string[];
  helperText?: string;
}

export interface DocumentClause {
  number: string;
  heading: string;
  body: string;
}

export interface TemplateFAQ {
  question: string;
  answer: string;
}

export interface ContractTemplate {
  slug: string;
  title: string;
  shortTitle: string;
  category: TemplateCategory;
  description: string;
  seoTitle: string;
  seoDescription: string;
  partyALabel: string;
  partyBLabel: string;
  estimatedMinutes: number;
  clauseCount: number;
  popular?: boolean;
  keyHighlights: string[];
  fields: TemplateField[];
  faqs: TemplateFAQ[];
  generateClauses: (values: Record<string, string>) => DocumentClause[];
  getPartiesSummary: (values: Record<string, string>) => {
    partyA: string;
    partyB: string;
    effectiveDate: string;
    jurisdiction: string;
  };
}

function formatMoneyFromValues(values: Record<string, string>, amountKey = 'totalFee', currencyKey = 'contractCurrency'): string {
  const raw = parseFloat(values[amountKey] || '0');
  const code = values[currencyKey] || 'USD';
  if (isNaN(raw)) return formatCurrencyAmount(0, code);
  return `${formatCurrencyAmount(raw, code)} (${code})`;
}

function formatDateReadable(dateStr: string): string {
  if (!dateStr) return '[Effective Date]';
  const parsed = new Date(dateStr + 'T00:00:00');
  if (isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const TODAY_ISO = new Date().toISOString().split('T')[0];

export const CONTRACT_TEMPLATES: ContractTemplate[] = [
  // 1. Freelance Service Agreement
  {
    slug: 'freelance-service-agreement',
    title: 'Freelance Service Agreement',
    shortTitle: 'Freelance Service',
    category: 'Freelance & Tech',
    description: 'Protect scope, milestone payments, intellectual property rights, and late-payment penalties for client projects.',
    seoTitle: 'Free Freelance Service Agreement Generator | ContractCraft',
    seoDescription: 'Create a custom Freelance Service Agreement in minutes. Lock in project scope, payment milestones, IP ownership, and late fee protection with instant PDF & Word export.',
    partyALabel: 'Client',
    partyBLabel: 'Service Provider',
    estimatedMinutes: 3,
    clauseCount: 8,
    popular: true,
    keyHighlights: [
      'Clear deliverable scope and revision limits to prevent scope creep',
      'Milestone payment schedule with enforceable late-fee interest',
      'Intellectual property transfer conditioned upon full payment',
      'Mutual confidentiality and clean termination notice terms',
    ],
    fields: [
      { key: 'partyA', label: 'Client Name / Company', type: 'text', placeholder: 'e.g. Horizon Retail Ltd.', defaultValue: 'Horizon Retail Ltd.' },
      { key: 'partyB', label: 'Freelancer / Agency Name', type: 'text', placeholder: 'e.g. Amani Creative Studio', defaultValue: 'Amani Creative Studio' },
      { key: 'effectiveDate', label: 'Effective Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Country / Jurisdiction', type: 'text', placeholder: 'e.g. Kenya / United States / UK', defaultValue: 'Kenya' },
      { key: 'scopeOfWork', label: 'Scope of Services & Deliverables', type: 'textarea', placeholder: 'Describe deliverables, timelines, and revision rounds...', defaultValue: 'Brand identity redesign, visual style guide, marketing collateral templates, and up to two (2) consolidated rounds of revisions.' },
      { key: 'totalFee', label: 'Total Project Fee', type: 'currency-fee', placeholder: '2500', defaultValue: '2500' },
      { key: 'paymentSchedule', label: 'Payment Schedule', type: 'select', defaultValue: '50% upfront deposit, 50% upon final delivery', options: ['100% upfront upon signing', '50% upfront deposit, 50% upon final delivery', '40% deposit, 30% midpoint milestone, 30% completion', 'Monthly retainer payable on the 1st of each month'] },
      { key: 'lateFeePercent', label: 'Monthly Late Payment Fee (%) & Notice Days', type: 'select', defaultValue: '2% per month · 14 days notice', options: ['1.5% per month · 14 days notice', '2% per month · 14 days notice', '5% flat late fee · 30 days notice', '2% per month · 7 days notice'] },
    ],
    faqs: [
      {
        question: 'When does intellectual property transfer to the client under this agreement?',
        answer: 'Clause 4 explicitly conditions the assignment of final work product copyrights on the Client completing 100% of all invoiced fees. Until final payment clears, the Service Provider retains full ownership.',
      },
      {
        question: 'Can I use this freelance contract for international clients?',
        answer: 'Yes. You can specify any governing country or state jurisdiction and choose any global currency for the project fee using the built-in multi-currency converter.',
      },
      {
        question: 'How does this protect against endless client revisions?',
        answer: 'The Scope of Services field embeds your exact deliverable boundaries directly into Clause 1, and Clause 2 specifies that out-of-scope requests require a written Change Order and additional fee.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Client Name]',
      partyB: v.partyB || '[Service Provider]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const feeText = formatMoneyFromValues(v);
      const [lateFee, noticeDays] = (v.lateFeePercent || '2% per month · 14 days notice').split(' · ');
      return [
        {
          number: '1',
          heading: 'Engagement and Scope of Services',
          body: `${v.partyA || '[Client]'} ("Client") hereby engages ${v.partyB || '[Service Provider]'} ("Provider") as an independent professional to perform the following services: ${v.scopeOfWork || '[Scope of Services]'}. Provider shall perform the Services diligently, in accordance with prevailing industry standards, and deliver completed work according to mutually agreed milestones.`,
        },
        {
          number: '2',
          heading: 'Compensation and Payment Terms',
          body: `In consideration for the Services, Client agrees to pay Provider a total fee of ${feeText}. Payment shall follow this schedule: ${v.paymentSchedule || '50% upfront deposit, 50% upon final delivery'}. Invoices are due within seven (7) business days of issuance. Any out-of-scope additions or extra revision rounds beyond those stated in Clause 1 shall be billed separately upon written approval.`,
        },
        {
          number: '3',
          heading: 'Late Payment Interest and Suspension',
          body: `If any undisputed invoice remains unpaid past its due date, overdue balances shall accrue a late fee of ${lateFee || '2% per month'} (or the maximum rate permitted under the laws of ${v.jurisdiction || '[Jurisdiction]'}). Provider reserves the right to pause active deliverables without penalty until overdue amounts are settled in full.`,
        },
        {
          number: '4',
          heading: 'Intellectual Property Rights',
          body: `Upon Provider's receipt of full payment under Clause 2, all right, title, and interest in the final approved deliverables created specifically for Client shall transfer to Client. Provider retains ownership of pre-existing tools, frameworks, stock components, and general know-how, granting Client a non-exclusive license to use them as embedded in the deliverables.`,
        },
        {
          number: '5',
          heading: 'Confidentiality',
          body: `Each party agrees to hold in strict confidence all non-public business, technical, financial, and client information disclosed during the engagement. Neither party shall disclose such Confidential Information to third parties without prior written consent, except as required by law. This obligation survives termination for three (3) years.`,
        },
        {
          number: '6',
          heading: 'Independent Contractor Status',
          body: `Provider is an independent contractor and not an employee, partner, or agent of Client. Provider is solely responsible for their own taxes, statutory contributions, insurance, and business expenses. Nothing in this Agreement creates an employment relationship.`,
        },
        {
          number: '7',
          heading: 'Term and Termination',
          body: `This Agreement commences on ${formatDateReadable(v.effectiveDate)} and continues until completion of the Services unless terminated earlier. Either party may terminate this Agreement for convenience by providing ${noticeDays || '14 days notice'} in writing. Upon termination, Client shall pay Provider pro-rata for all work completed and expenses incurred up to the termination date.`,
        },
        {
          number: '8',
          heading: 'Governing Law and Dispute Resolution',
          body: buildGoverningLawText(v.jurisdiction),
        },
      ];
    },
  },

  // 2. Non-Disclosure Agreement (NDA)
  {
    slug: 'non-disclosure-agreement',
    title: 'Non-Disclosure Agreement (NDA)',
    shortTitle: 'Non-Disclosure (NDA)',
    category: 'Business & Finance',
    description: 'Safeguard trade secrets, pitch decks, source code, and sensitive business negotiations with mutual or one-way confidentiality.',
    seoTitle: 'Non-Disclosure Agreement (NDA) Generator | ContractCraft',
    seoDescription: 'Generate a legally structured Mutual or One-Way Non-Disclosure Agreement (NDA). Protect proprietary data, IP, and client lists with instant PDF & Word export.',
    partyALabel: 'Disclosing Party',
    partyBLabel: 'Receiving Party',
    estimatedMinutes: 2,
    clauseCount: 7,
    popular: true,
    keyHighlights: [
      'Supports both Mutual (two-way) and Unilateral (one-way) confidentiality',
      'Defines trade secrets, source code, financial data, and customer lists',
      'Includes non-circumvention and non-solicitation safeguards',
      'Customizable confidentiality survival period (2 to 5 years)',
    ],
    fields: [
      { key: 'partyA', label: 'Disclosing Party Name / Company', type: 'text', placeholder: 'e.g. Kestrel Ventures Ltd.', defaultValue: 'Kestrel Ventures Ltd.' },
      { key: 'partyB', label: 'Receiving Party Name / Company', type: 'text', placeholder: 'e.g. Daniel Okafor Consulting', defaultValue: 'Daniel Okafor Consulting' },
      { key: 'effectiveDate', label: 'Effective Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Governing Country / State', type: 'text', placeholder: 'e.g. United Kingdom / Kenya / Delaware', defaultValue: 'United Kingdom' },
      { key: 'ndaType', label: 'NDA Structure', type: 'select', defaultValue: 'Mutual NDA (Both parties share & protect secrets)', options: ['Mutual NDA (Both parties share & protect secrets)', 'One-Way NDA (Disclosing Party shares with Receiving Party)'] },
      { key: 'purpose', label: 'Business Purpose of Disclosure', type: 'textarea', placeholder: 'Evaluate a potential software partnership, investment, or vendor engagement...', defaultValue: 'Evaluating a potential commercial partnership, product integration, and strategic investment opportunity.' },
      { key: 'survivalYears', label: 'Confidentiality Duration (Years)', type: 'select', defaultValue: '3 Years', options: ['2 Years', '3 Years', '5 Years', 'Indefinite for Trade Secrets'] },
      { key: 'nonSolicit', label: 'Include Non-Circumvention & Non-Solicit?', type: 'select', defaultValue: 'Yes (12-month non-solicitation & non-circumvention)', options: ['Yes (12-month non-solicitation & non-circumvention)', 'No (Confidentiality obligations only)'] },
    ],
    faqs: [
      {
        question: 'Should I pick a Mutual NDA or a One-Way NDA?',
        answer: 'Choose a Mutual NDA when both companies or founders will share sensitive data (such as partnership talks or joint ventures). Choose a One-Way NDA when only one side is sharing proprietary decks, financials, or code with a contractor or candidate.',
      },
      {
        question: 'What information is excluded from confidentiality?',
        answer: 'Standard legal exclusions apply automatically in Clause 3: information that is already public without breach, lawfully received from a third party, or independently developed without reference to the confidential materials.',
      },
      {
        question: 'How long do the confidentiality obligations last?',
        answer: 'You can select 2, 3, or 5 years—or indefinite protection for statutory trade secrets—directly inside the builder.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Disclosing Party]',
      partyB: v.partyB || '[Receiving Party]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const isMutual = (v.ndaType || '').startsWith('Mutual');
      return [
        {
          number: '1',
          heading: 'Purpose and Nature of Agreement',
          body: `This ${isMutual ? 'Mutual' : 'Unilateral'} Non-Disclosure Agreement ("Agreement") is entered into as of ${formatDateReadable(v.effectiveDate)} between ${v.partyA || '[Party A]'} and ${v.partyB || '[Party B]'} solely for the purpose of ${v.purpose || 'evaluating a prospective business relationship'} ("Permitted Purpose").`,
        },
        {
          number: '2',
          heading: 'Definition of Confidential Information',
          body: `"Confidential Information" means all non-public information disclosed by ${isMutual ? 'either party to the other' : `${v.partyA || '[Disclosing Party]'} to ${v.partyB || '[Receiving Party]'}`}, whether orally, visually, or in writing, including trade secrets, business plans, pricing, source code, technical architectures, customer lists, financial statements, and strategic roadmaps.`,
        },
        {
          number: '3',
          heading: 'Exclusions from Confidential Information',
          body: `Confidential Information does not include information that: (a) becomes publicly available without breach of this Agreement; (b) was lawfully in the Receiving Party's possession prior to disclosure; (c) is independently developed without use of the Disclosing Party's Confidential Information; or (d) is lawfully obtained from a third party without confidentiality restrictions.`,
        },
        {
          number: '4',
          heading: 'Obligations of Non-Disclosure and Standard of Care',
          body: `The Receiving Party shall: (a) hold all Confidential Information in strict confidence using at least the same degree of care it uses to protect its own confidential data, and no less than reasonable care; (b) restrict access strictly to employees or advisors with a need to know who are bound by written confidentiality duties; and (c) not use Confidential Information for any purpose other than the Permitted Purpose.`,
        },
        {
          number: '5',
          heading: 'Return or Destruction of Materials',
          body: `Upon written request or termination of discussions, the Receiving Party shall promptly return or certify permanent destruction of all documents, copies, and electronic files containing Confidential Information within ten (10) business days, excluding routine automated archival backups retained under security controls.`,
        },
        {
          number: '6',
          heading: 'Term, Survival, and Non-Circumvention',
          body: `The confidentiality obligations under this Agreement shall remain in effect for ${v.survivalYears || '3 Years'} following the Effective Date. ${(v.nonSolicit || '').startsWith('Yes') ? 'Furthermore, for twelve (12) months following disclosure, neither party shall bypass the other to directly solicit introduced clients, vendors, or key employees without written consent.' : 'No license or transfer of intellectual property rights is granted by implication under this Agreement.'}`,
        },
        {
          number: '7',
          heading: 'Injunctive Relief and Governing Law',
          body: `Because unauthorized disclosure may cause irreparable harm for which monetary damages are inadequate, the injured party is entitled to seek immediate injunctive relief in addition to legal remedies. ${buildGoverningLawText(v.jurisdiction)}`,
        },
      ];
    },
  },

  // 3. Independent Contractor Contract
  {
    slug: 'independent-contractor-contract',
    title: 'Independent Contractor Contract',
    shortTitle: 'Independent Contractor',
    category: 'Freelance & Tech',
    description: 'Onboard remote specialists, agencies, or consultants cleanly with clear tax status, IP assignment, and deliverable terms.',
    seoTitle: 'Independent Contractor Contract Generator | ContractCraft',
    seoDescription: 'Draft a compliant Independent Contractor Agreement specifying contractor status, compensation, IP assignment, and termination rules. Export to PDF or Word.',
    partyALabel: 'Company / Hiring Entity',
    partyBLabel: 'Independent Contractor',
    estimatedMinutes: 3,
    clauseCount: 8,
    keyHighlights: [
      'Explicit non-employee classification and tax responsibility clauses',
      'Work-made-for-hire and intellectual property assignment language',
      'Flexible hourly, retainer, or fixed-fee billing structures',
      'Confidentiality, non-solicitation, and termination notice terms',
    ],
    fields: [
      { key: 'partyA', label: 'Company Name', type: 'text', placeholder: 'e.g. Veridian Logistics Inc.', defaultValue: 'Veridian Logistics Inc.' },
      { key: 'partyB', label: 'Contractor Name / LLC', type: 'text', placeholder: 'e.g. Samuel Mwangi Tech Ltd.', defaultValue: 'Samuel Mwangi Tech Ltd.' },
      { key: 'effectiveDate', label: 'Start Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Governing Jurisdiction', type: 'text', placeholder: 'e.g. United States / Kenya / Canada', defaultValue: 'United States (Delaware)' },
      { key: 'services', label: 'Role & Deliverables Summary', type: 'textarea', placeholder: 'Describe ongoing services or project deliverables...', defaultValue: 'Full-stack cloud infrastructure optimization, API integrations, and bi-weekly engineering sprints.' },
      { key: 'totalFee', label: 'Compensation Amount', type: 'currency-fee', placeholder: '4000', defaultValue: '4000' },
      { key: 'billingCycle', label: 'Billing Frequency', type: 'select', defaultValue: 'Monthly retainer invoiced net 15 days', options: ['Monthly retainer invoiced net 15 days', 'Bi-weekly invoicing upon timesheet approval', 'Fixed milestone payments', 'Weekly invoicing net 7 days'] },
      { key: 'noticeDays', label: 'Termination Notice Period', type: 'select', defaultValue: '14 days written notice', options: ['7 days written notice', '14 days written notice', '30 days written notice'] },
    ],
    faqs: [
      {
        question: 'How does this contract avoid employee misclassification issues?',
        answer: 'Clause 3 confirms the Contractor controls their own working hours, methods, and equipment, carries independent tax obligations, and is free to serve non-competing clients.',
      },
      {
        question: 'Does the Company own the work created by the contractor?',
        answer: 'Yes. Clause 5 assigns all Work Product, code, designs, and documentation created under the engagement to the Company upon payment.',
      },
      {
        question: 'Can either side end the contract early?',
        answer: 'Yes. Both parties retain the right to terminate for convenience with the notice period you select (7, 14, or 30 days) while settling earned fees up to the final day.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Company]',
      partyB: v.partyB || '[Contractor]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const feeText = formatMoneyFromValues(v);
      return [
        {
          number: '1',
          heading: 'Retention and Scope of Services',
          body: `${v.partyA || '[Company]'} ("Company") retains ${v.partyB || '[Contractor]'} ("Contractor") as an independent contractor to provide the following specialized services: ${v.services || '[Services Description]'}. Contractor shall maintain professional standards and coordinate progress updates with Company's designated point of contact.`,
        },
        {
          number: '2',
          heading: 'Fees and Invoicing Schedule',
          body: `Company shall compensate Contractor at ${feeText}, billed according to the following arrangement: ${v.billingCycle || 'Monthly retainer invoiced net 15 days'}. Company shall reimburse pre-approved, itemized out-of-pocket expenses supported by receipts.`,
        },
        {
          number: '3',
          heading: 'Independent Contractor Classification & Taxes',
          body: `Contractor operates as an independent business entity and is not an employee, partner, or joint venturer of Company. Contractor retains control over the manner, schedule, and tools used to perform the Services and is solely responsible for income taxes, self-employment contributions, health coverage, and statutory filings.`,
        },
        {
          number: '4',
          heading: 'Confidential Information',
          body: `Contractor acknowledges access to proprietary systems, customer records, and commercial strategies of Company. Contractor shall keep all Confidential Information strictly private, use it solely to deliver the Services, and refrain from external disclosure during and for three (3) years after this Agreement.`,
        },
        {
          number: '5',
          heading: 'Ownership of Work Product',
          body: `Subject to full payment of applicable fees, all deliverables, software, inventions, and documentation conceived or produced by Contractor under this Agreement ("Work Product") shall be the sole property of Company as work-made-for-hire or via irrevocable assignment. Contractor retains rights to general pre-existing libraries.`,
        },
        {
          number: '6',
          heading: 'Representations and Non-Infringement',
          body: `Contractor warrants that all Work Product delivered will be original or properly licensed and will not knowingly infringe third-party intellectual property rights, and that Contractor holds full authority to enter into this Agreement without conflicting obligations.`,
        },
        {
          number: '7',
          heading: 'Term and Termination',
          body: `This Agreement takes effect on ${formatDateReadable(v.effectiveDate)} and remains active until Services conclude or earlier termination. Either party may terminate without cause upon ${v.noticeDays || '14 days written notice'}. Upon termination, Company shall pay Contractor for all Services satisfactorily rendered prior to termination.`,
        },
        {
          number: '8',
          heading: 'Governing Law',
          body: buildGoverningLawText(v.jurisdiction),
        },
      ];
    },
  },

  // 4. Residential Lease & Rental Agreement
  {
    slug: 'residential-lease-agreement',
    title: 'Residential Lease & Rental Agreement',
    shortTitle: 'Residential Lease',
    category: 'Real Estate & Assets',
    description: 'Comprehensive landlord-tenant lease covering monthly rent, security deposit, utilities, maintenance, and eviction notice.',
    seoTitle: 'Residential Lease & Rental Agreement Generator | ContractCraft',
    seoDescription: 'Create a clear Residential Lease Agreement for apartments, houses, or rooms. Covers rent due dates, security deposits, repairs, and termination rules.',
    partyALabel: 'Landlord',
    partyBLabel: 'Tenant',
    estimatedMinutes: 4,
    clauseCount: 8,
    popular: true,
    keyHighlights: [
      'Property address, lease term, and occupancy limits clearly defined',
      'Security deposit rules, refund timeline, and permitted deductions',
      'Maintenance split between structural landlord duties and tenant upkeep',
      'Subletting restrictions, entry notice, and default remedies',
    ],
    fields: [
      { key: 'partyA', label: 'Landlord / Property Manager Name', type: 'text', placeholder: 'e.g. Oakridge Properties Ltd.', defaultValue: 'Oakridge Properties Ltd.' },
      { key: 'partyB', label: 'Tenant Full Name(s)', type: 'text', placeholder: 'e.g. Grace Wanjiku & Peter Njoroge', defaultValue: 'Grace Wanjiku' },
      { key: 'effectiveDate', label: 'Lease Start Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'City / Country / Jurisdiction', type: 'text', placeholder: 'e.g. Nairobi, Kenya', defaultValue: 'Nairobi, Kenya' },
      { key: 'propertyAddress', label: 'Rental Property Address', type: 'textarea', placeholder: 'Full street address, apartment/unit number...', defaultValue: 'Unit 4B, Kilimani Terraces, Rose Avenue, Nairobi' },
      { key: 'totalFee', label: 'Monthly Rent Amount', type: 'currency-fee', placeholder: '850', defaultValue: '850' },
      { key: 'leaseTerm', label: 'Lease Duration & Deposit', type: 'select', defaultValue: '12 Months · 1 Month Security Deposit', options: ['12 Months · 1 Month Security Deposit', '12 Months · 2 Months Security Deposit', '6 Months · 1 Month Security Deposit', 'Month-to-Month · 1 Month Security Deposit'] },
      { key: 'utilities', label: 'Utilities & Notice Period', type: 'select', defaultValue: 'Tenant pays electricity, water & internet · 30 days notice', options: ['Tenant pays electricity, water & internet · 30 days notice', 'Water included; Tenant pays electricity & internet · 30 days notice', 'All utilities included in rent · 30 days notice', 'Tenant pays all utilities · 60 days notice'] },
    ],
    faqs: [
      {
        question: 'When must the landlord return the security deposit?',
        answer: 'Clause 3 specifies that the security deposit must be refunded within 14 to 30 days after move-out inspection, less any itemized deductions for unpaid rent or damage beyond normal wear and tear.',
      },
      {
        question: 'Can the tenant sublet the apartment or list it on Airbnb?',
        answer: 'No. Clause 6 prohibits subletting, assignment, or short-term vacation rentals without the Landlord’s prior written permission.',
      },
      {
        question: 'Does this lease work outside the United States?',
        answer: 'Yes. You can enter any city/country jurisdiction and price monthly rent in KES, NGN, GBP, EUR, USD, ZAR, or any other global currency.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Landlord]',
      partyB: v.partyB || '[Tenant]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const rentText = formatMoneyFromValues(v);
      const [duration, deposit] = (v.leaseTerm || '12 Months · 1 Month Security Deposit').split(' · ');
      const [utilityTerms, noticeTerms] = (v.utilities || 'Tenant pays electricity, water & internet · 30 days notice').split(' · ');
      return [
        {
          number: '1',
          heading: 'Premises and Lease Term',
          body: `${v.partyA || '[Landlord]'} ("Landlord") leases to ${v.partyB || '[Tenant]'} ("Tenant") the residential premises located at ${v.propertyAddress || '[Property Address]'} ("Premises") strictly for private residential use. The lease term is ${duration || '12 Months'}, commencing on ${formatDateReadable(v.effectiveDate)}.`,
        },
        {
          number: '2',
          heading: 'Monthly Rent and Payment Method',
          body: `Tenant agrees to pay a monthly rent of ${rentText}, payable in advance on or before the 5th day of each calendar month via bank transfer, mobile money, or other agreed payment channel. A late charge of 5% may apply to rent unpaid more than five (5) days past the due date.`,
        },
        {
          number: '3',
          heading: 'Security Deposit',
          body: `Upon signing this Agreement, Tenant shall pay ${deposit || '1 Month Security Deposit'} held by Landlord as security against unpaid rent or physical damage beyond normal wear and tear. The deposit shall not be applied toward final month's rent without written consent and shall be refunded within twenty-one (21) days after Tenant vacates and returns all keys, accompanied by an itemized deduction statement if applicable.`,
        },
        {
          number: '4',
          heading: 'Utilities and Municipal Charges',
          body: `Utility responsibilities are allocated as follows: ${utilityTerms || 'Tenant pays electricity, water & internet'}. Tenant shall keep utility accounts current and avoid service disconnection during the tenancy.`,
        },
        {
          number: '5',
          heading: 'Maintenance, Repairs, and Landlord Entry',
          body: `Landlord shall maintain structural components, roofing, plumbing, and major electrical systems in habitable condition. Tenant shall keep the Premises clean, replace routine consumables (bulbs, batteries), and promptly report leaks or defects. Landlord may inspect or conduct repairs upon providing at least twenty-four (24) hours' advance notice, except in emergencies.`,
        },
        {
          number: '6',
          heading: 'Occupancy, Alterations, and Subletting',
          body: `Only named Tenants and immediate authorized occupants may reside on the Premises. Tenant shall not make structural alterations, paint walls, or sublet, assign, or list the Premises for short-term stays without Landlord's prior written consent.`,
        },
        {
          number: '7',
          heading: 'Renewal and Termination Notice',
          body: `Either party wishing to terminate or decline renewal at the end of the fixed term (or during a periodic tenancy) shall deliver at least ${noticeTerms || '30 days notice'} in writing. Tenant agrees to surrender the Premises broom-clean with all keys and fixtures intact.`,
        },
        {
          number: '8',
          heading: 'Default and Governing Law',
          body: `Failure to pay rent or cure a material lease violation after written statutory notice constitutes default, entitling Landlord to pursue possession and arrears. ${buildGoverningLawText(v.jurisdiction)}`,
        },
      ];
    },
  },

  // 5. Social Media & Influencer Sponsorship Contract
  {
    slug: 'influencer-sponsorship-contract',
    title: 'Social Media & Influencer Sponsorship Contract',
    shortTitle: 'Influencer Sponsorship',
    category: 'Creative & Events',
    description: 'Define campaign deliverables, posting schedules, FTC disclosure rules, whitelisting rights, and exclusivity.',
    seoTitle: 'Influencer & Brand Sponsorship Contract Generator | ContractCraft',
    seoDescription: 'Generate a Creator & Brand Sponsorship Agreement covering TikTok/Instagram/YouTube deliverables, usage rights, exclusivity, and sponsor payouts.',
    partyALabel: 'Brand / Sponsor',
    partyBLabel: 'Creator / Influencer',
    estimatedMinutes: 3,
    clauseCount: 7,
    keyHighlights: [
      'Exact post count, platform formats, and content approval window',
      'Paid media usage rights / whitelisting duration and boundaries',
      'Category exclusivity window to prevent competitor conflicts',
      'Clear FTC/advertising disclosure compliance and kill-fee protection',
    ],
    fields: [
      { key: 'partyA', label: 'Brand / Agency Name', type: 'text', placeholder: 'e.g. Lumina Skincare Co.', defaultValue: 'Lumina Skincare Co.' },
      { key: 'partyB', label: 'Creator Name / Handle', type: 'text', placeholder: 'e.g. Zola Ndlovu (@zolan)', defaultValue: 'Zola Ndlovu (@zolan)' },
      { key: 'effectiveDate', label: 'Campaign Start Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Governing Jurisdiction', type: 'text', placeholder: 'e.g. South Africa / US / UK', defaultValue: 'South Africa' },
      { key: 'deliverables', label: 'Content Deliverables & Platforms', type: 'textarea', placeholder: 'e.g. 2 Instagram Reels, 3 Stories with swipe-up link, 1 TikTok video...', defaultValue: 'Two (2) 60-second Instagram Reels, four (4) Instagram Story frames with tracked link, and one (1) dedicated TikTok integration.' },
      { key: 'totalFee', label: 'Sponsorship Fee', type: 'currency-fee', placeholder: '1800', defaultValue: '1800' },
      { key: 'usageRights', label: 'Brand Usage & Exclusivity Rights', type: 'select', defaultValue: '90-day paid ad usage · 30-day category exclusivity', options: ['Organic repost only · No category exclusivity', '90-day paid ad usage · 30-day category exclusivity', '6-month paid whitelisting · 60-day category exclusivity', '12-month global commercial usage · 90-day exclusivity'] },
      { key: 'paymentTerms', label: 'Payout Schedule', type: 'select', defaultValue: '50% upon signing, 50% within 7 days of live posting', options: ['100% upfront before production', '50% upon signing, 50% within 7 days of live posting', '100% net 15 days after campaign completion'] },
    ],
    faqs: [
      {
        question: 'Who owns the raw video content created for the campaign?',
        answer: 'Clause 4 confirms the Creator retains copyright in their original content while granting the Brand a defined license (organic repost or paid ad usage for the timeframe you choose).',
      },
      {
        question: 'What happens if the Brand cancels after content is already filmed?',
        answer: 'Clause 6 includes a kill-fee safeguard ensuring the Creator retains the upfront deposit (or 50% of the campaign fee) if the Brand cancels after production begins without Creator breach.',
      },
      {
        question: 'Does this cover ad disclosures?',
        answer: 'Yes. Clause 3 requires clear sponsorship tags (#ad, #sponsored, or platform Paid Partnership labels) in compliance with advertising regulations.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Brand]',
      partyB: v.partyB || '[Creator]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const feeText = formatMoneyFromValues(v);
      const [usage, exclusivity] = (v.usageRights || '90-day paid ad usage · 30-day category exclusivity').split(' · ');
      return [
        {
          number: '1',
          heading: 'Campaign Deliverables and Production',
          body: `${v.partyA || '[Brand]'} ("Brand") engages ${v.partyB || '[Creator]'} ("Creator") starting ${formatDateReadable(v.effectiveDate)} to produce and publish the following sponsored content: ${v.deliverables || '[Deliverables]'}. Creator shall submit draft concepts or edits at least three (3) business days prior to scheduled publication for one (1) round of factual and brand-safety review.`,
        },
        {
          number: '2',
          heading: 'Sponsorship Compensation',
          body: `Brand shall pay Creator a total sponsorship fee of ${feeText} according to the following schedule: ${v.paymentTerms || '50% upon signing, 50% within 7 days of live posting'}. Delayed payments beyond seven (7) days past due accrue 2% monthly interest.`,
        },
        {
          number: '3',
          heading: 'Advertising Disclosure and Creative Control',
          body: `Creator agrees to include clear, conspicuous sponsorship disclosures (#ad, #sponsored, or native platform Paid Partnership tags) in compliance with applicable advertising standards. Subject to Brand's factual brief, Creator retains authentic editorial voice and creative style.`,
        },
        {
          number: '4',
          heading: 'Content License and Usage Rights',
          body: `Creator retains copyright in all original content produced. Brand is granted a non-exclusive license covering: ${usage || '90-day paid ad usage'}, with mandatory Creator credit where customary. Extended commercial buyouts or third-party sublicensing require a separate written licensing fee.`,
        },
        {
          number: '5',
          heading: 'Category Exclusivity',
          body: `During the campaign and for the agreed window (${exclusivity || '30-day category exclusivity'}), Creator shall not publish sponsored promotions for direct competitors offering competing products in Brand's primary product category, unless pre-approved in writing.`,
        },
        {
          number: '6',
          heading: 'Cancellation and Kill Fee',
          body: `If Brand cancels the campaign after production or filming has commenced for reasons unrelated to Creator breach, Brand remains obligated to pay fifty percent (50%) of the total fee (or retain all deposits already paid) as a kill fee.`,
        },
        {
          number: '7',
          heading: 'Independent Status and Governing Law',
          body: `Creator acts as an independent contractor and not an employee of Brand. ${buildGoverningLawText(v.jurisdiction)}`,
        },
      ];
    },
  },

  // 6. Web Design & Software Development Contract
  {
    slug: 'web-development-contract',
    title: 'Web Design & Software Development Contract',
    shortTitle: 'Web & Software Dev',
    category: 'Freelance & Tech',
    description: 'Essential SaaS, website, and app contract covering sprints, acceptance testing, source code IP, and post-launch support.',
    seoTitle: 'Web Design & Software Development Contract Generator | ContractCraft',
    seoDescription: 'Build a Web & Software Development Agreement with milestone payments, bug-fix warranty, acceptance testing, and source code transfer terms.',
    partyALabel: 'Client',
    partyBLabel: 'Developer / Agency',
    estimatedMinutes: 4,
    clauseCount: 8,
    popular: true,
    keyHighlights: [
      'Milestone-based sprints with formal client acceptance testing window',
      'Open-source & third-party library licensing disclosures',
      'Source code & repository transfer conditioned on final invoice settlement',
      'Post-launch bug-fix warranty window (14 to 60 days)',
    ],
    fields: [
      { key: 'partyA', label: 'Client Name / Company', type: 'text', placeholder: 'e.g. Meridian FinTech Ltd.', defaultValue: 'Meridian FinTech Ltd.' },
      { key: 'partyB', label: 'Developer / Agency Name', type: 'text', placeholder: 'e.g. PixelForge Engineering', defaultValue: 'PixelForge Engineering' },
      { key: 'effectiveDate', label: 'Project Start Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Governing Jurisdiction', type: 'text', placeholder: 'e.g. United States / UK / Kenya', defaultValue: 'United States (California)' },
      { key: 'techScope', label: 'Technical Specifications & Deliverables', type: 'textarea', placeholder: 'Website/app features, stack, CMS, API integrations...', defaultValue: 'Custom responsive marketing site and customer portal built in React & TypeScript, Stripe billing integration, responsive mobile views, and production deployment.' },
      { key: 'totalFee', label: 'Development Fee', type: 'currency-fee', placeholder: '6500', defaultValue: '6500' },
      { key: 'milestones', label: 'Milestone Payment Schedule', type: 'select', defaultValue: '40% kickoff, 30% staging beta, 30% production launch', options: ['40% kickoff, 30% staging beta, 30% production launch', '50% deposit, 50% upon UAT approval', 'Monthly sprint billing (Net 14)'] },
      { key: 'warrantyDays', label: 'Post-Launch Bug-Fix Warranty', type: 'select', defaultValue: '30 days complimentary bug-fix warranty', options: ['14 days complimentary bug-fix warranty', '30 days complimentary bug-fix warranty', '60 days complimentary bug-fix warranty'] },
    ],
    faqs: [
      {
        question: 'What happens if the client delays providing copy, logos, or feedback?',
        answer: 'Clause 3 protects the developer by extending delivery deadlines day-for-day for client delays and pausing inactive projects after 21 days.',
      },
      {
        question: 'Are third-party hosting and SaaS API costs included in the developer fee?',
        answer: 'No. Clause 2 specifies that domain registration, cloud hosting, SSL, paid fonts, and third-party API subscriptions are billed directly to the Client.',
      },
      {
        question: 'When does the client receive the Git repository and source code?',
        answer: 'Clause 5 grants full custom source code ownership and repository access immediately after final milestone payment is received.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Client]',
      partyB: v.partyB || '[Developer]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const feeText = formatMoneyFromValues(v);
      return [
        {
          number: '1',
          heading: 'Project Scope and Technical Deliverables',
          body: `${v.partyA || '[Client]'} ("Client") engages ${v.partyB || '[Developer]'} ("Developer") commencing ${formatDateReadable(v.effectiveDate)} to design, engineer, and deploy the following software deliverables: ${v.techScope || '[Technical Specifications]'}. Any new features outside this specification require a written Change Request detailing revised cost and timeline.`,
        },
        {
          number: '2',
          heading: 'Fees, Milestones, and Third-Party Costs',
          body: `Client shall pay Developer ${feeText} structured as: ${v.milestones || '40% kickoff, 30% staging beta, 30% production launch'}. Domain fees, cloud hosting, paid plugins, and third-party API usage fees are Client's direct responsibility unless itemized otherwise.`,
        },
        {
          number: '3',
          heading: 'Client Materials and Acceptance Testing',
          body: `Client shall supply required branding, copy, and API credentials promptly. Delivery timelines extend automatically for Client-caused delays. Upon staging delivery, Client has seven (7) business days for User Acceptance Testing (UAT); deliverables not rejected in writing with reproducible defects within that period are deemed accepted.`,
        },
        {
          number: '4',
          heading: 'Post-Launch Warranty and Maintenance',
          body: `Developer provides a ${v.warrantyDays || '30 days complimentary bug-fix warranty'} covering reproducible defects against the agreed specifications. New features, third-party API breaking changes, or ongoing hosting management after launch require a separate maintenance retainer.`,
        },
        {
          number: '5',
          heading: 'Source Code Ownership and Open-Source Components',
          body: `Upon full payment of all project invoices, Developer assigns to Client all custom source code and UI assets created specifically for the Project. Developer retains ownership of pre-existing developer utilities, boilerplates, and open-source libraries, which remain subject to their respective MIT/Apache licenses.`,
        },
        {
          number: '6',
          heading: 'Confidentiality and Credentials Security',
          body: `Both parties agree to safeguard proprietary business data, API keys, staging access, and user information disclosed during development and not share them with unauthorized third parties.`,
        },
        {
          number: '7',
          heading: 'Limitation of Liability',
          body: `To the maximum extent permitted by law, Developer's aggregate liability arising out of this Agreement shall not exceed the total fees actually paid by Client under Clause 2, and neither party is liable for indirect or consequential lost profits.`,
        },
        {
          number: '8',
          heading: 'Termination and Governing Law',
          body: `Either party may terminate with fourteen (14) days' written notice for uncured material breach. Client shall compensate Developer for all completed milestones and hours worked prior to termination. ${buildGoverningLawText(v.jurisdiction)}`,
        },
      ];
    },
  },

  // 7. Business Partnership Agreement
  {
    slug: 'business-partnership-agreement',
    title: 'Business Partnership Agreement',
    shortTitle: 'Business Partnership',
    category: 'Business & Finance',
    description: 'Align co-founders and business partners on equity ownership, capital contributions, profit splits, voting, and exit buyouts.',
    seoTitle: 'Business Partnership & Co-Founder Agreement | ContractCraft',
    seoDescription: 'Draft a clear Business Partnership Agreement defining equity percentages, capital contributions, profit distributions, decision-making, and buyout terms.',
    partyALabel: 'Managing Partner (Party A)',
    partyBLabel: 'Co-Partner (Party B)',
    estimatedMinutes: 4,
    clauseCount: 8,
    keyHighlights: [
      'Exact ownership equity split and initial capital contribution record',
      'Profit & loss distribution schedule and partner draw policies',
      'Deadlock resolution, voting thresholds, and management authority',
      'Voluntary exit, disability, and Right of First Refusal buyout clauses',
    ],
    fields: [
      { key: 'partyA', label: 'Partner A Full Name', type: 'text', placeholder: 'e.g. Evelyn Kamau', defaultValue: 'Evelyn Kamau' },
      { key: 'partyB', label: 'Partner B Full Name', type: 'text', placeholder: 'e.g. Marcus Vance', defaultValue: 'Marcus Vance' },
      { key: 'effectiveDate', label: 'Partnership Effective Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Country / State of Formation', type: 'text', placeholder: 'e.g. Kenya / United Kingdom / US', defaultValue: 'Kenya' },
      { key: 'businessName', label: 'Partnership Business Name & Purpose', type: 'textarea', placeholder: 'Legal trading name and primary business activity...', defaultValue: 'Savanna Roast Co. — Specialty coffee sourcing, wholesale distribution, and e-commerce retail.' },
      { key: 'totalFee', label: 'Combined Initial Capital Contribution', type: 'currency-fee', placeholder: '20000', defaultValue: '20000' },
      { key: 'equitySplit', label: 'Ownership & Profit Split (Partner A / Partner B)', type: 'select', defaultValue: '50% Partner A / 50% Partner B', options: ['50% Partner A / 50% Partner B', '60% Partner A / 40% Partner B', '70% Partner A / 30% Partner B', '51% Partner A / 49% Partner B'] },
      { key: 'decisionRule', label: 'Major Decision Voting Rule', type: 'select', defaultValue: 'Unanimous consent for debts, equity, or sale', options: ['Unanimous consent for debts, equity, or sale', 'Majority equity vote for all strategic decisions'] },
    ],
    faqs: [
      {
        question: 'What happens if one partner wants to leave the business?',
        answer: 'Clause 6 establishes a Right of First Refusal and fair-market buyout valuation mechanism so an exiting partner cannot sell their stake to an outside stranger without offering it to the remaining partner first.',
      },
      {
        question: 'How are profits and losses shared?',
        answer: 'Clause 3 distributes net profits and losses strictly in proportion to the Ownership Split selected, after retaining agreed working capital reserves.',
      },
      {
        question: 'Can partners bind the company to large loans unilaterally?',
        answer: 'No. Clause 4 requires mutual written approval before taking on bank debt, issuing new equity, or signing major leases.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Partner A]',
      partyB: v.partyB || '[Partner B]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const capText = formatMoneyFromValues(v);
      return [
        {
          number: '1',
          heading: 'Formation, Name, and Business Purpose',
          body: `${v.partyA || '[Partner A]'} and ${v.partyB || '[Partner B]'} ("Partners") hereby form a commercial partnership as of ${formatDateReadable(v.effectiveDate)} operating under the trade name and purpose: ${v.businessName || '[Business Name & Purpose]'}.`,
        },
        {
          number: '2',
          heading: 'Capital Contributions and Ownership Equity',
          body: `The Partners commit an aggregate initial capital contribution of ${capText}. Ownership equity and voting interests are allocated as follows: ${v.equitySplit || '50% Partner A / 50% Partner B'}. No Partner is obligated to contribute additional capital without unanimous written agreement.`,
        },
        {
          number: '3',
          heading: 'Profits, Losses, and Distributions',
          body: `Net profits and losses of the Partnership shall be allocated strictly in accordance with each Partner's ownership percentage. Cash distributions shall be declared quarterly or annually after reserving adequate working capital, tax obligations, and operating reserves.`,
        },
        {
          number: '4',
          heading: 'Management Authority and Decision Making',
          body: `Day-to-day operations shall be managed collaboratively in good faith. Major commitments—including borrowing funds, pledging partnership assets, admitting new partners, or selling the business—require: ${v.decisionRule || 'Unanimous consent for debts, equity, or sale'}.`,
        },
        {
          number: '5',
          heading: 'Books, Banking, and Financial Transparency',
          body: `All Partnership funds shall be maintained in a dedicated business bank account. Complete accounting records shall be kept at the principal place of business and remain open for inspection by either Partner at any reasonable time.`,
        },
        {
          number: '6',
          heading: 'Withdrawal, Death, and Buyout Rights',
          body: `A Partner desiring to withdraw must deliver sixty (60) days' written notice. The remaining Partner holds an exclusive Right of First Refusal for thirty (30) days to purchase the departing Partner's interest at fair market value determined by an independent accountant, payable over twelve (12) monthly installments if mutually elected.`,
        },
        {
          number: '7',
          heading: 'Confidentiality and Non-Competition',
          body: `During the Partnership and for eighteen (18) months after exit, no Partner shall disclose trade secrets or operate a directly competing venture soliciting the Partnership's active customers.`,
        },
        {
          number: '8',
          heading: 'Dispute Resolution and Governing Law',
          body: buildGoverningLawText(v.jurisdiction),
        },
      ];
    },
  },

  // 8. Photography & Videography Event Contract
  {
    slug: 'photography-event-contract',
    title: 'Photography & Videography Event Contract',
    shortTitle: 'Photography & Video',
    category: 'Creative & Events',
    description: 'Lock in event coverage hours, non-refundable retainer, gallery delivery turnaround, model release, and cancellation terms.',
    seoTitle: 'Photography & Videography Event Contract Generator | ContractCraft',
    seoDescription: 'Create a Wedding, Corporate, or Event Photography & Videography Contract. Secure deposits, delivery timelines, copyright, and rescheduling rules.',
    partyALabel: 'Client',
    partyBLabel: 'Photographer / Videographer',
    estimatedMinutes: 3,
    clauseCount: 7,
    keyHighlights: [
      'Event date, venue, and exact coverage hours locked in writing',
      'Non-refundable booking retainer and pre-event balance due date',
      'Edited photo/video turnaround timeline and digital delivery method',
      'Photographer copyright retention with personal/commercial client license',
    ],
    fields: [
      { key: 'partyA', label: 'Client Name(s)', type: 'text', placeholder: 'e.g. Nadia & Liam Carter', defaultValue: 'Nadia & Liam Carter' },
      { key: 'partyB', label: 'Photographer / Studio Name', type: 'text', placeholder: 'e.g. Lumiere Visuals Studio', defaultValue: 'Lumiere Visuals Studio' },
      { key: 'effectiveDate', label: 'Event Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'City / Country / Jurisdiction', type: 'text', placeholder: 'e.g. London, UK', defaultValue: 'London, UK' },
      { key: 'eventDetails', label: 'Event Venue, Hours & Package Scope', type: 'textarea', placeholder: 'Venue location, coverage hours, deliverables...', defaultValue: '8 hours full-day wedding coverage at Kew Conservatory, 2 photographers, 450+ edited high-resolution photos, and a 5-minute highlight reel.' },
      { key: 'totalFee', label: 'Total Package Fee', type: 'currency-fee', placeholder: '2200', defaultValue: '2200' },
      { key: 'retainerTerms', label: 'Retainer & Final Balance', type: 'select', defaultValue: '30% non-refundable retainer now, 70% due 7 days before event', options: ['30% non-refundable retainer now, 70% due 7 days before event', '50% booking deposit now, 50% on event day', '100% upfront upon booking'] },
      { key: 'deliveryWindow', label: 'Editing Turnaround Time', type: 'select', defaultValue: '21 business days via online gallery', options: ['14 business days via online gallery', '21 business days via online gallery', '30 business days via online gallery', '45 business days for full wedding film & photos'] },
    ],
    faqs: [
      {
        question: 'Is the booking deposit refundable if the client cancels?',
        answer: 'Clause 2 clearly states the initial retainer reserves the exclusive calendar date and is non-refundable if the Client cancels, though rescheduling credit may apply with advance notice.',
      },
      {
        question: 'Are raw unedited photos or RAW video files included?',
        answer: 'No. Industry-standard Clause 4 confirms that only finished, color-graded deliverables are provided, ensuring consistent studio quality.',
      },
      {
        question: 'What happens in case of photographer illness or force majeure?',
        answer: 'Clause 6 commits the Studio to source a qualified replacement shooter of comparable style or refund all unearned fees in full.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Client]',
      partyB: v.partyB || '[Photographer]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const feeText = formatMoneyFromValues(v);
      return [
        {
          number: '1',
          heading: 'Event Coverage and Package Scope',
          body: `${v.partyA || '[Client]'} ("Client") hires ${v.partyB || '[Studio]'} ("Photographer") to capture photo/video coverage on ${formatDateReadable(v.effectiveDate)} under the following scope: ${v.eventDetails || '[Event Venue & Package]'}. Overtime beyond contracted hours is billed at a mutually agreed hourly rate.`,
        },
        {
          number: '2',
          heading: 'Package Fee and Retainer Policy',
          body: `The total investment for this coverage is ${feeText}, payable as follows: ${v.retainerTerms || '30% non-refundable retainer now, 70% due 7 days before event'}. Because Photographer turns away competing bookings for the Event Date, the initial retainer is non-refundable upon cancellation by Client.`,
        },
        {
          number: '3',
          heading: 'Delivery Timeline and Editing Standards',
          body: `Photographer shall curate, color-grade, and deliver the final edited gallery within ${v.deliveryWindow || '21 business days via online gallery'}. Minor archival backup is maintained for six (6) months post-delivery; Client is encouraged to download local backups promptly.`,
        },
        {
          number: '4',
          heading: 'Copyright, Print Release, and RAW Files',
          body: `Photographer retains sole copyright in all captured images and footage and grants Client a perpetual personal/event usage and print license. Raw unedited files (RAW/DNG/log clips) remain proprietary studio assets and are not delivered unless expressly purchased.`,
        },
        {
          number: '5',
          heading: 'Cooperation, Meals, and Venue Access',
          body: `Client agrees to coordinate venue permissions and designate a family or event coordinator to assist with group shots. For events exceeding six (6) hours, Client shall provide a hot meal for the creative crew during the reception break.`,
        },
        {
          number: '6',
          heading: 'Force Majeure and Backup Coverage',
          body: `In the unlikely event of extreme emergency, illness, or Force Majeure preventing attendance, Photographer shall make every effort to secure a qualified associate shooter or promptly refund 100% of all fees paid by Client, which shall constitute Photographer's sole liability.`,
        },
        {
          number: '7',
          heading: 'Model Release and Governing Law',
          body: `Unless Client requests privacy restrictions in writing prior to the event, Photographer may display select images in their portfolio and website. ${buildGoverningLawText(v.jurisdiction)}`,
        },
      ];
    },
  },

  // 9. Equipment & Vehicle Rental Agreement
  {
    slug: 'equipment-rental-agreement',
    title: 'Equipment & Vehicle Rental Agreement',
    shortTitle: 'Equipment & Vehicle Rental',
    category: 'Real Estate & Assets',
    description: 'Protect machinery, camera gear, or commercial vehicles with condition logs, security deposits, liability, and late return fees.',
    seoTitle: 'Equipment & Vehicle Rental Agreement Generator | ContractCraft',
    seoDescription: 'Generate an Equipment or Vehicle Rental Agreement covering daily/weekly rates, security deposit, damage liability, insurance, and late return penalties.',
    partyALabel: 'Owner / Lessor',
    partyBLabel: 'Renter / Lessee',
    estimatedMinutes: 3,
    clauseCount: 7,
    keyHighlights: [
      'Detailed asset description, serial/registration ID, and condition check',
      'Security deposit and clear responsibility for damage, theft, or loss',
      'Prohibition on unauthorized sub-rental or off-territory operation',
      'Daily late-return fee schedule and indemnification protection',
    ],
    fields: [
      { key: 'partyA', label: 'Equipment / Vehicle Owner Name', type: 'text', placeholder: 'e.g. Apex Fleet & Gear Rentals', defaultValue: 'Apex Fleet & Gear Rentals' },
      { key: 'partyB', label: 'Renter Name / Company', type: 'text', placeholder: 'e.g. Rift Valley Construction Ltd.', defaultValue: 'Rift Valley Construction Ltd.' },
      { key: 'effectiveDate', label: 'Pickup / Rental Start Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Governing Country / State', type: 'text', placeholder: 'e.g. Kenya / Australia / US', defaultValue: 'Kenya' },
      { key: 'assetDescription', label: 'Equipment / Vehicle Description & Serial/Plate ID', type: 'textarea', placeholder: 'Make, model, serial number, included accessories...', defaultValue: '2023 Toyota Hilux Double Cab (Reg: KDM 482Q) with spare tire, jack, GPS tracker, and roof rack.' },
      { key: 'totalFee', label: 'Total Rental Fee', type: 'currency-fee', placeholder: '600', defaultValue: '600' },
      { key: 'rentalDuration', label: 'Rental Period & Security Deposit', type: 'select', defaultValue: '7 Days · Refundable security deposit required', options: ['3 Days · Refundable security deposit required', '7 Days · Refundable security deposit required', '14 Days · Refundable security deposit required', '30 Days · 1-week security deposit required'] },
      { key: 'latePenalty', label: 'Late Return Fee Policy', type: 'select', defaultValue: '20% of daily rate per hour late / full extra day after 3 hours', options: ['20% of daily rate per hour late / full extra day after 3 hours', '150% daily rental rate per overdue day', 'Fixed 10% daily surcharge'] },
    ],
    faqs: [
      {
        question: 'Who is responsible if the rented gear or vehicle is stolen or damaged?',
        answer: 'Clause 4 places full care, custody, and risk of loss on the Renter from pickup until physical inspection and check-in by the Owner.',
      },
      {
        question: 'Can the renter lend the equipment to a subcontractor?',
        answer: 'No. Clause 5 forbids subleasing, lending, or transferring possession to any third party without the Owner’s prior written authorization.',
      },
      {
        question: 'Does this cover both vehicles and production/construction gear?',
        answer: 'Yes. The Asset Description field accommodates vehicle registration plates as well as camera, audio, or heavy machinery serial numbers.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Owner]',
      partyB: v.partyB || '[Renter]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const feeText = formatMoneyFromValues(v);
      const [period, depositNote] = (v.rentalDuration || '7 Days · Refundable security deposit required').split(' · ');
      return [
        {
          number: '1',
          heading: 'Leased Equipment / Vehicle Identification',
          body: `${v.partyA || '[Owner]'} ("Owner") rents to ${v.partyB || '[Renter]'} ("Renter") the following asset in verified working condition: ${v.assetDescription || '[Asset Description & Serial/Plate ID]'} ("Equipment"). By taking possession, Renter confirms the Equipment has been inspected and is free of unreported defects.`,
        },
        {
          number: '2',
          heading: 'Rental Term, Fees, and Deposit',
          body: `The rental duration is ${period || '7 Days'} starting ${formatDateReadable(v.effectiveDate)}. Renter agrees to pay a total rental fee of ${feeText} upfront, along with a ${depositNote || 'refundable security deposit'} held against damage, fuel deficits, traffic fines, or overdue charges.`,
        },
        {
          number: '3',
          heading: 'Return Condition and Late Charges',
          body: `Renter shall return the Equipment cleanly at the agreed return time in the same mechanical and cosmetic condition as received, normal wear excepted. Overdue returns incur the following penalty: ${v.latePenalty || '150% daily rental rate per overdue day'}.`,
        },
        {
          number: '4',
          heading: 'Risk of Loss, Care, and Insurance',
          body: `From pickup until signed return receipt, Renter assumes full risk of theft, loss, vandalism, or operational damage. Renter shall operate the Equipment solely according to manufacturer guidelines and maintain valid commercial or personal insurance covering full replacement value where applicable.`,
        },
        {
          number: '5',
          heading: 'Prohibited Uses and No Sub-Rental',
          body: `Renter shall not sublease, pledge, modify, remove serial/GPS tags from, or transport the Equipment outside authorized operating territories without Owner's express written consent.`,
        },
        {
          number: '6',
          heading: 'Indemnification',
          body: `Renter agrees to indemnify and hold Owner harmless against all claims, traffic citations, injuries, or property damage arising out of Renter's possession or operation of the Equipment during the rental period.`,
        },
        {
          number: '7',
          heading: 'Title and Governing Law',
          body: `Ownership title remains exclusively with Owner at all times. ${buildGoverningLawText(v.jurisdiction)}`,
        },
      ];
    },
  },

  // 10. Consulting Services Agreement
  {
    slug: 'consulting-agreement',
    title: 'Consulting Services Agreement',
    shortTitle: 'Consulting Agreement',
    category: 'Business & Finance',
    description: 'Formalize advisory engagements, monthly retainers, strategic deliverables, confidentiality, and liability caps.',
    seoTitle: 'Consulting Services Agreement Generator | ContractCraft',
    seoDescription: 'Generate an executive Consulting Services Agreement covering advisory scope, monthly retainers, expenses, IP ownership, and limitation of liability.',
    partyALabel: 'Client Organization',
    partyBLabel: 'Consultant / Advisory Firm',
    estimatedMinutes: 3,
    clauseCount: 8,
    keyHighlights: [
      'Advisory scope, executive reporting cadence, and non-exclusive status',
      'Retainer or project fee structure with travel/expense reimbursement rules',
      'Strict confidentiality and non-solicitation protections',
      'Clear disclaimer of guaranteed business outcomes & liability cap',
    ],
    fields: [
      { key: 'partyA', label: 'Client Organization Name', type: 'text', placeholder: 'e.g. Crestline Holdings Ltd.', defaultValue: 'Crestline Holdings Ltd.' },
      { key: 'partyB', label: 'Consultant / Firm Name', type: 'text', placeholder: 'e.g. Aegis Strategy Advisors', defaultValue: 'Aegis Strategy Advisors' },
      { key: 'effectiveDate', label: 'Engagement Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Governing Jurisdiction', type: 'text', placeholder: 'e.g. UAE / UK / US / Kenya', defaultValue: 'United Arab Emirates (DIFC)' },
      { key: 'advisoryScope', label: 'Advisory Mandate & Deliverables', type: 'textarea', placeholder: 'Strategic audit, financial modeling, market expansion plan...', defaultValue: 'Go-to-market expansion advisory, unit-economics financial model audit, and weekly executive leadership briefings.' },
      { key: 'totalFee', label: 'Consulting Fee / Retainer', type: 'currency-fee', placeholder: '5000', defaultValue: '5000' },
      { key: 'retainerCycle', label: 'Billing Structure', type: 'select', defaultValue: 'Monthly retainer payable in advance', options: ['Monthly retainer payable in advance', 'Fixed engagement fee (50% start, 50% report delivery)', 'Hourly advisory billed bi-weekly'] },
      { key: 'noticeDays', label: 'Termination Notice', type: 'select', defaultValue: '30 days written notice', options: ['14 days written notice', '30 days written notice', '60 days written notice'] },
    ],
    faqs: [
      {
        question: 'Does a consulting contract guarantee specific revenue or financial results?',
        answer: 'No. Clause 6 states clearly that the Consultant provides professional expertise and best-effort strategic advice, while Client retains sole responsibility for implementation decisions and commercial outcomes.',
      },
      {
        question: 'Can the consultant advise other non-competing businesses?',
        answer: 'Yes. Clause 3 confirms the engagement is non-exclusive provided the Consultant avoids direct conflicts of interest and honors confidentiality.',
      },
      {
        question: 'How are travel and out-of-pocket expenses handled?',
        answer: 'Clause 2 requires Client’s prior written approval for travel or third-party data expenses before reimbursement.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Client]',
      partyB: v.partyB || '[Consultant]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const feeText = formatMoneyFromValues(v);
      return [
        {
          number: '1',
          heading: 'Advisory Engagement and Scope',
          body: `${v.partyA || '[Client]'} ("Client") retains ${v.partyB || '[Consultant]'} ("Consultant") effective ${formatDateReadable(v.effectiveDate)} to provide specialized advisory services comprising: ${v.advisoryScope || '[Advisory Scope]'}.`,
        },
        {
          number: '2',
          heading: 'Consulting Fees and Expenses',
          body: `Client shall pay Consultant ${feeText} on the following basis: ${v.retainerCycle || 'Monthly retainer payable in advance'}. Pre-approved travel, accommodation, and third-party research costs shall be reimbursed at actual receipted cost within fifteen (15) days of invoicing.`,
        },
        {
          number: '3',
          heading: 'Independent Advisory Status & Non-Exclusivity',
          body: `Consultant performs services as an independent contractor. This engagement is non-exclusive, and Consultant may advise other organizations provided no direct conflict of interest or breach of Clause 4 occurs.`,
        },
        {
          number: '4',
          heading: 'Confidentiality and Data Protection',
          body: `Consultant shall maintain strict confidentiality over all strategic plans, financial statements, board materials, and personnel information received from Client, using such data solely for delivering the advisory mandate.`,
        },
        {
          number: '5',
          heading: 'Intellectual Property of Reports',
          body: `Upon full payment, Client receives full ownership of bespoke reports and models prepared exclusively for Client. Consultant retains proprietary methodologies, analytical frameworks, and benchmarking templates.`,
        },
        {
          number: '6',
          heading: 'No Outcome Guarantee & Limitation of Liability',
          body: `Consultant exercises reasonable professional skill and diligence but makes no warranty regarding specific revenue, fundraising, or market outcomes. Consultant's maximum aggregate liability shall not exceed total fees paid by Client in the preceding three (3) months.`,
        },
        {
          number: '7',
          heading: 'Term and Termination',
          body: `Either party may terminate this Agreement without cause upon ${v.noticeDays || '30 days written notice'}. Client shall settle all fees earned and approved expenses incurred up to the effective termination date.`,
        },
        {
          number: '8',
          heading: 'Governing Law',
          body: buildGoverningLawText(v.jurisdiction),
        },
      ];
    },
  },

  // 11. Bill of Sale / Asset Purchase Agreement
  {
    slug: 'bill-of-sale',
    title: 'Bill of Sale / Asset Purchase Agreement',
    shortTitle: 'Bill of Sale',
    category: 'Real Estate & Assets',
    description: 'Transfer ownership cleanly for vehicles, electronics, machinery, or business inventory with clear title warranties.',
    seoTitle: 'Bill of Sale & Asset Purchase Agreement Generator | ContractCraft',
    seoDescription: 'Generate a legal Bill of Sale for vehicles, equipment, or business assets. Document purchase price, serial numbers, title warranty, and as-is terms.',
    partyALabel: 'Seller',
    partyBLabel: 'Buyer',
    estimatedMinutes: 2,
    clauseCount: 7,
    keyHighlights: [
      'Identifies asset make, model, VIN/serial number, and condition',
      'Seller warranty of clear, lien-free ownership title',
      'Clear "As-Is, Where-Is" or limited warranty selection',
      'Immediate risk-of-loss transfer upon payment & delivery',
    ],
    fields: [
      { key: 'partyA', label: 'Seller Full Name / Company', type: 'text', placeholder: 'e.g. Samuel Osei', defaultValue: 'Samuel Osei' },
      { key: 'partyB', label: 'Buyer Full Name / Company', type: 'text', placeholder: 'e.g. Accra Logistics Ltd.', defaultValue: 'Accra Logistics Ltd.' },
      { key: 'effectiveDate', label: 'Sale & Transfer Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Country / State of Sale', type: 'text', placeholder: 'e.g. Ghana / US / Kenya', defaultValue: 'Ghana' },
      { key: 'assetDetails', label: 'Asset Description, Serial / VIN & Condition', type: 'textarea', placeholder: 'Make, model, year, serial/VIN number, included items...', defaultValue: '2021 Ford Transit Cargo Van, VIN: WF0XXXTTGXMA19283, mileage 64,200 km, together with two sets of keys and service logbook.' },
      { key: 'totalFee', label: 'Purchase Price', type: 'currency-fee', placeholder: '14500', defaultValue: '14500' },
      { key: 'paymentMethod', label: 'Payment Method & Confirmation', type: 'select', defaultValue: 'Cleared bank transfer / mobile money upon signing', options: ['Cleared bank transfer / mobile money upon signing', 'Cashier’s check / verified wire', '50% deposit, 50% upon title handover'] },
      { key: 'warrantyOption', label: 'Condition & Warranty Basis', type: 'select', defaultValue: 'Sold "As-Is, Where-Is" with Seller warranty of clear title', options: ['Sold "As-Is, Where-Is" with Seller warranty of clear title', '30-day limited mechanical/functional warranty from Seller'] },
    ],
    faqs: [
      {
        question: 'Does a Bill of Sale prove there are no hidden loans or liens on the item?',
        answer: 'Yes. Clause 3 contains an explicit legal warranty by the Seller confirming they are the lawful owner and that the asset is free from any bank liens, encumbrances, or unpaid taxes.',
      },
      {
        question: 'When does responsibility for the vehicle or equipment pass to the buyer?',
        answer: 'Clause 5 transfers risk of loss, insurance responsibility, and ownership immediately upon verified payment and physical handover.',
      },
      {
        question: 'What does "As-Is, Where-Is" mean?',
        answer: 'It means the Buyer has inspected the item and accepts its current physical condition on the date of sale, with no implied warranties other than clear title.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Seller]',
      partyB: v.partyB || '[Buyer]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const priceText = formatMoneyFromValues(v);
      return [
        {
          number: '1',
          heading: 'Transfer of Asset Ownership',
          body: `For value received, ${v.partyA || '[Seller]'} ("Seller") hereby sells, assigns, and transfers to ${v.partyB || '[Buyer]'} ("Buyer") on ${formatDateReadable(v.effectiveDate)} all right, title, and ownership interest in the following personal property: ${v.assetDetails || '[Asset Description & Serial/VIN]'} ("Asset").`,
        },
        {
          number: '2',
          heading: 'Purchase Price and Payment Receipt',
          body: `The agreed total purchase price is ${priceText}, paid via ${v.paymentMethod || 'Cleared bank transfer / mobile money upon signing'}. Execution of this Bill of Sale constitutes Seller's acknowledgment of payment or binding payment commitment as specified.`,
        },
        {
          number: '3',
          heading: 'Seller Warranty of Clear Title',
          body: `Seller warrants and represents that Seller is the sole lawful owner of the Asset, holds full authority to sell it, and that the Asset is transferred completely free and clear of all liens, chattel mortgages, unpaid fines, security interests, or third-party claims.`,
        },
        {
          number: '4',
          heading: 'Condition of Asset and Disclaimers',
          body: `Buyer acknowledges inspecting (or waiving inspection of) the Asset. The transaction is concluded on the following basis: ${v.warrantyOption || 'Sold "As-Is, Where-Is" with Seller warranty of clear title'}.`,
        },
        {
          number: '5',
          heading: 'Delivery and Risk of Loss',
          body: `Physical possession and risk of loss, theft, or damage pass immediately to Buyer upon delivery and payment confirmation. Buyer is solely responsible for post-sale registration, transfer taxes, licensing, and insurance.`,
        },
        {
          number: '6',
          heading: 'Further Assurances',
          body: `Seller agrees to execute any motor-vehicle transfer forms, serial registration updates, or auxiliary title filings reasonably needed to record Buyer's ownership with local authorities.`,
        },
        {
          number: '7',
          heading: 'Entire Agreement and Governing Law',
          body: `This Bill of Sale constitutes the entire agreement regarding the Asset transfer. ${buildGoverningLawText(v.jurisdiction)}`,
        },
      ];
    },
  },

  // 12. Loan & Promissory Note Agreement
  {
    slug: 'promissory-note',
    title: 'Loan & Promissory Note Agreement',
    shortTitle: 'Loan & Promissory Note',
    category: 'Business & Finance',
    description: 'Document personal or business loans with principal amount, interest rate, repayment schedule, late fees, and default remedies.',
    seoTitle: 'Loan Agreement & Promissory Note Generator | ContractCraft',
    seoDescription: 'Create a legally binding Loan & Promissory Note Agreement. Set principal amount, interest rate, installment schedule, prepayment rights, and default terms.',
    partyALabel: 'Lender',
    partyBLabel: 'Borrower',
    estimatedMinutes: 3,
    clauseCount: 8,
    keyHighlights: [
      'Unambiguous promise to pay principal sum plus stated interest',
      'Lump-sum maturity date or structured monthly installment schedule',
      'Prepayment without penalty and default acceleration clause',
      'Recovery of reasonable legal/collection costs upon default',
    ],
    fields: [
      { key: 'partyA', label: 'Lender Full Name / Entity', type: 'text', placeholder: 'e.g. Victoria Capital Partners', defaultValue: 'Victoria Capital Partners' },
      { key: 'partyB', label: 'Borrower Full Name / Entity', type: 'text', placeholder: 'e.g. David Mutua Enterprises', defaultValue: 'David Mutua Enterprises' },
      { key: 'effectiveDate', label: 'Loan Disbursement Date', type: 'date', defaultValue: TODAY_ISO },
      { key: 'jurisdiction', label: 'Governing Country / State', type: 'text', placeholder: 'e.g. Kenya / US / UK', defaultValue: 'Kenya' },
      { key: 'totalFee', label: 'Principal Loan Amount', type: 'currency-fee', placeholder: '5000', defaultValue: '5000' },
      { key: 'interestRate', label: 'Annual Interest Rate (%)', type: 'select', defaultValue: '8% per annum simple interest', options: ['0% (Interest-free friendly/business loan)', '5% per annum simple interest', '8% per annum simple interest', '12% per annum simple interest', '15% per annum simple interest'] },
      { key: 'repaymentPlan', label: 'Repayment Schedule & Maturity', type: 'select', defaultValue: '12 equal monthly installments starting 30 days after disbursement', options: ['Single lump-sum repayment within 90 days', 'Single lump-sum repayment within 6 months', '6 equal monthly installments', '12 equal monthly installments starting 30 days after disbursement', '24 equal monthly installments'] },
      { key: 'collateralNote', label: 'Security / Collateral Terms', type: 'textarea', placeholder: 'Unsecured promissory note, or describe collateral pledged...', defaultValue: 'Unsecured personal/corporate promise to pay, backed by Borrower’s general business assets and personal guarantee.' },
    ],
    faqs: [
      {
        question: 'Can the borrower repay the loan early without extra fees?',
        answer: 'Yes. Clause 4 allows full or partial prepayment at any time without penalty, reducing future accrued interest.',
      },
      {
        question: 'What happens if the borrower misses a scheduled installment?',
        answer: 'Clause 5 grants a short grace period (7 days), after which default interest applies and the Lender can accelerate the entire remaining balance.',
      },
      {
        question: 'Is a 0% interest-free family or founder loan valid?',
        answer: 'Yes. You can select 0% interest in the builder while still keeping clear written maturity dates and legal enforceability.',
      },
    ],
    getPartiesSummary: (v) => ({
      partyA: v.partyA || '[Lender]',
      partyB: v.partyB || '[Borrower]',
      effectiveDate: formatDateReadable(v.effectiveDate),
      jurisdiction: v.jurisdiction || '[Jurisdiction]',
    }),
    generateClauses: (v) => {
      const principalText = formatMoneyFromValues(v);
      return [
        {
          number: '1',
          heading: 'Promise to Pay Principal',
          body: `For value received as a loan disbursed on ${formatDateReadable(v.effectiveDate)}, ${v.partyB || '[Borrower]'} ("Borrower") unconditionally promises to pay to the order of ${v.partyA || '[Lender]'} ("Lender") the principal sum of ${principalText}, together with applicable interest as set forth below.`,
        },
        {
          number: '2',
          heading: 'Interest Rate',
          body: `The unpaid principal balance shall bear interest at ${v.interestRate || '8% per annum simple interest'}, calculated from the Loan Disbursement Date until paid in full, subject to maximum statutory interest limits under the laws of ${v.jurisdiction || '[Jurisdiction]'}.`,
        },
        {
          number: '3',
          heading: 'Repayment Schedule',
          body: `Borrower shall repay principal and accrued interest according to the following schedule: ${v.repaymentPlan || '12 equal monthly installments starting 30 days after disbursement'}. Payments shall be applied first to accrued late charges, second to accrued interest, and third to principal reduction.`,
        },
        {
          number: '4',
          heading: 'Prepayment Rights',
          body: `Borrower may prepay the loan in whole or in part at any time prior to maturity without prepayment penalty or exit fee. Interest ceases to accrue on prepaid principal amounts from the date cleared funds are received.`,
        },
        {
          number: '5',
          heading: 'Security and Collateral',
          body: `Security arrangement for this Note: ${v.collateralNote || 'Unsecured promissory note.'}`,
        },
        {
          number: '6',
          heading: 'Default and Acceleration',
          body: `An Event of Default occurs if Borrower fails to make any scheduled payment within seven (7) days of its due date or becomes insolvent. Upon default, Lender may declare the entire unpaid principal and accrued interest immediately due and payable upon written notice.`,
        },
        {
          number: '7',
          heading: 'Collection Costs and Waivers',
          body: `If this Note is referred for collection or legal enforcement following default, Borrower agrees to pay reasonable legal and collection costs permitted by law. Delay by Lender in enforcing any right does not constitute a waiver.`,
        },
        {
          number: '8',
          heading: 'Governing Law',
          body: buildGoverningLawText(v.jurisdiction),
        },
      ];
    },
  },
];

export function getTemplateBySlug(slug: string | undefined): ContractTemplate | undefined {
  if (!slug) return undefined;
  return CONTRACT_TEMPLATES.find((t) => t.slug === slug);
}

export const TEMPLATE_CATEGORIES: ('All' | TemplateCategory)[] = [
  'All',
  'Freelance & Tech',
  'Business & Finance',
  'Real Estate & Assets',
  'Creative & Events',
];
