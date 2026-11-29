import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, Check, ChevronDown, RotateCcw } from 'lucide-react';
import { CONTRACT_TEMPLATES, getTemplateBySlug } from '../data/templates';
import { JURISDICTION_PROFILES, matchJurisdictionProfile } from '../data/jurisdictions';
import { useCurrency } from '../context/CurrencyContext';
import { UnlockPlan, useUnlock } from '../context/UnlockContext';
import { useSavedDocuments } from '../context/SavedDocumentsContext';
import { CurrencySelector } from '../components/CurrencySelector';
import { FeeConverterWidget } from '../components/FeeConverterWidget';
import { DocumentPreview } from '../components/DocumentPreview';
import { CheckoutModal } from '../components/CheckoutModal';

export function TemplateBuilderPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const template = getTemplateBySlug(slug);
  const { selectedCurrency } = useCurrency();
  const { isTemplateUnlocked } = useUnlock();
  const { saveDocument } = useSavedDocuments();

  const [values, setValues] = useState<Record<string, string>>({});
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<UnlockPlan>('single');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [justSaved, setJustSaved] = useState(false);

  const restoredState = location.state as
    | { restoredDocId?: string; restoredValues?: Record<string, string> }
    | null;

  // Initialize or restore form values when template slug or restored state changes
  useEffect(() => {
    if (!template) return;
    if (restoredState?.restoredValues) {
      setValues(restoredState.restoredValues);
    } else {
      const defaults: Record<string, string> = {
        contractCurrency: selectedCurrency || 'USD',
      };
      for (const field of template.fields) {
        defaults[field.key] = field.defaultValue;
      }
      setValues(defaults);
    }
    setOpenFaqIdx(0);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [template?.slug, restoredState?.restoredDocId]);

  const isUnlocked = template ? isTemplateUnlocked(template.slug) : false;

  // Automatically save unlocked documents to "My Saved Files"
  useEffect(() => {
    if (!template || !isUnlocked || Object.keys(values).length === 0) return;
    const parties = template.getPartiesSummary(values);
    saveDocument({
      slug: template.slug,
      title: template.title,
      partyA: parties.partyA,
      partyB: parties.partyB,
      effectiveDate: parties.effectiveDate,
      jurisdiction: parties.jurisdiction,
      values,
      unlocked: true,
    });
  }, [isUnlocked, template?.slug]);

  // Dynamic SEO Title, Meta Description, OpenGraph, and JSON-LD Schema
  useEffect(() => {
    if (!template) return;

    document.title = template.seoTitle;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', template.seoDescription);
    setMeta('meta[property="og:title"]', template.seoTitle);
    setMeta('meta[property="og:description"]', template.seoDescription);
    setMeta('meta[name="twitter:title"]', template.seoTitle);
    setMeta('meta[name="twitter:description"]', template.seoDescription);

    // Inject Schema.org FAQPage + WebApplication JSON-LD
    const scriptId = 'contractcraft-seo-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: template.title,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'All',
          description: template.seoDescription,
          url: window.location.href,
        },
        {
          '@type': 'FAQPage',
          mainEntity: template.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: f.answer,
            },
          })),
        },
      ],
    };

    script.textContent = JSON.stringify(structuredData);

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [template]);

  const clauses = useMemo(() => {
    if (!template) return [];
    return template.generateClauses(values);
  }, [template, values]);

  if (!template) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#0F172A]">
          Template Not Found
        </h1>
        <p className="text-sm text-slate-600">
          The legal template you requested does not exist. Browse our 12 ready-to-use agreements below.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F172A] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Templates</span>
        </Link>
      </div>
    );
  }

  const hasFeeField = template.fields.some((f) => f.type === 'currency-fee');

  const handleFieldChange = (key: string, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleSaveToMyFiles = () => {
    const parties = template.getPartiesSummary(values);
    saveDocument({
      slug: template.slug,
      title: template.title,
      partyA: parties.partyA,
      partyB: parties.partyB,
      effectiveDate: parties.effectiveDate,
      jurisdiction: parties.jurisdiction,
      values,
      unlocked: isUnlocked,
      lastExportedFormat: isUnlocked ? undefined : 'draft',
    });
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2200);
  };

  const handleResetDefaults = () => {
    const defaults: Record<string, string> = {
      contractCurrency: selectedCurrency || 'USD',
    };
    for (const field of template.fields) {
      defaults[field.key] = field.defaultValue;
    }
    setValues(defaults);
  };

  const relatedTemplates = CONTRACT_TEMPLATES.filter((t) => t.slug !== template.slug).slice(0, 3);

  return (
    <div className="bg-slate-50/50">
      {/* Header & Breadcrumb Strip */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
            <Link to="/" className="hover:text-[#0F172A] transition-colors">
              Templates
            </Link>
            <span aria-hidden="true">/</span>
            <span>{template.category}</span>
            <span aria-hidden="true">/</span>
            <span className="text-[#0F172A] font-medium">{template.shortTitle}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                {template.title}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-3xl">
                {template.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleSaveToMyFiles}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap"
              >
                {justSaved ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>Saved to My Files</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-3.5 h-3.5 text-[#059669]" />
                    <span>Save to My Files</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleResetDefaults}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 hover:text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sample Data</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Split-Screen Interactive Document Builder */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Simple Form (5 cols) */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0F172A]">
                    Agreement Details
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Updates your document preview instantaneously
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {template.fields.length} fields
                </span>
              </div>

              <div className="space-y-4">
                {template.fields.map((field) => {
                  if (field.type === 'textarea') {
                    return (
                      <div key={field.key}>
                        <label
                          htmlFor={`field-${field.key}`}
                          className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                        >
                          {field.label}
                        </label>
                        <textarea
                          id={`field-${field.key}`}
                          rows={3}
                          value={values[field.key] ?? ''}
                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'select' && field.options) {
                    return (
                      <div key={field.key}>
                        <label
                          htmlFor={`field-${field.key}`}
                          className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                        >
                          {field.label}
                        </label>
                        <select
                          id={`field-${field.key}`}
                          value={values[field.key] ?? ''}
                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#10B981]"
                        >
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  if (field.type === 'currency-fee') {
                    return (
                      <div key={field.key}>
                        <label
                          htmlFor={`field-${field.key}`}
                          className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                        >
                          {field.label}
                        </label>
                        <div className="grid grid-cols-12 gap-2">
                          <div className="col-span-5">
                            <CurrencySelector
                              variant="inline"
                              value={values.contractCurrency || 'USD'}
                              onChange={(code) => handleFieldChange('contractCurrency', code)}
                              align="left"
                            />
                          </div>
                          <div className="col-span-7">
                            <input
                              id={`field-${field.key}`}
                              type="number"
                              min="0"
                              step="any"
                              value={values[field.key] ?? ''}
                              onChange={(e) => handleFieldChange(field.key, e.target.value)}
                              placeholder={field.placeholder}
                              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#10B981]"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  }

                  if (field.key === 'jurisdiction') {
                    const currentVal = values[field.key] ?? '';
                    const matchedProfile = matchJurisdictionProfile(currentVal);
                    const isPreset = JURISDICTION_PROFILES.some((j) => j.id === currentVal);
                    return (
                      <div key={field.key} className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor={`field-${field.key}`}
                            className="block text-xs font-semibold text-[#0F172A]"
                          >
                            {field.label}
                          </label>
                          {matchedProfile && (
                            <span className="text-[11px] font-medium text-[#059669]">
                              {matchedProfile.flag} Auto-adapted legal phrasing
                            </span>
                          )}
                        </div>
                        <select
                          aria-label="Select country jurisdiction"
                          value={isPreset ? currentVal : '__custom__'}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (val === '__custom__') return;
                            const profile = matchJurisdictionProfile(val);
                            setValues((prev) => ({
                              ...prev,
                              jurisdiction: val,
                              ...(profile && !hasFeeField ? {} : {}),
                            }));
                          }}
                          className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#10B981]"
                        >
                          {JURISDICTION_PROFILES.map((j) => (
                            <option key={j.id} value={j.id}>
                              {j.flag} {j.label}
                            </option>
                          ))}
                          <option value="__custom__">Other / Custom City or State</option>
                        </select>
                        <input
                          id={`field-${field.key}`}
                          type="text"
                          value={currentVal}
                          onChange={(e) => handleFieldChange(field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className="w-full h-9 px-3 rounded-lg border border-slate-200 bg-slate-50 text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#10B981] focus:bg-white"
                        />
                        {matchedProfile && hasFeeField && values.contractCurrency !== matchedProfile.defaultCurrency && (
                          <button
                            type="button"
                            onClick={() =>
                              handleFieldChange('contractCurrency', matchedProfile.defaultCurrency)
                            }
                            className="text-[11px] font-semibold text-[#059669] hover:underline cursor-pointer"
                          >
                            Switch contract fee currency to {matchedProfile.defaultCurrency} ({matchedProfile.country})
                          </button>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div key={field.key}>
                      <label
                        htmlFor={`field-${field.key}`}
                        className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                      >
                        {field.label}
                      </label>
                      <input
                        id={`field-${field.key}`}
                        type={field.type === 'date' ? 'date' : 'text'}
                        value={values[field.key] ?? ''}
                        onChange={(e) => handleFieldChange(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Quick Contract Fee Currency Converter inside Builder */}
              <FeeConverterWidget
                currentAmount={values.totalFee || '1000'}
                currentCurrency={values.contractCurrency || 'USD'}
                onApplyConverted={(newAmount, newCurrency) => {
                  if (hasFeeField) {
                    setValues((prev) => ({
                      ...prev,
                      totalFee: newAmount,
                      contractCurrency: newCurrency,
                    }));
                  } else {
                    setValues((prev) => ({
                      ...prev,
                      contractCurrency: newCurrency,
                    }));
                  }
                }}
              />
            </div>
          </div>

          {/* Right Panel: Live Legal Document Preview (7 cols) */}
          <div className="lg:col-span-7">
            <DocumentPreview
              template={template}
              values={values}
              clauses={clauses}
              isUnlocked={isUnlocked}
              onOpenCheckout={(plan) => {
                setCheckoutPlan(plan);
                setCheckoutOpen(true);
              }}
            />
          </div>
        </div>
      </section>

      {/* Dedicated SEO Overview & FAQ Section */}
      <section className="bg-white border-t border-slate-200 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#0F172A]">
                Key Protections Included
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Every {template.title} generated with ContractCraft incorporates structured clauses tailored to modern commercial practice.
              </p>
              <ul className="space-y-3 pt-2">
                {template.keyHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <Check className="w-4 h-4 text-[#10B981] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold text-[#0F172A] mb-5">
                Frequently Asked Questions
              </h2>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
                {template.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={faq.question} className="bg-white">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <span className="text-sm font-semibold text-[#0F172A]">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Related Templates */}
          <div className="pt-8 border-t border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                More Popular Templates
              </h2>
              <Link
                to="/"
                className="text-xs font-semibold text-[#059669] hover:underline underline-offset-4"
              >
                View all 12 templates
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedTemplates.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/templates/${rel.slug}`}
                  className="group rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-[#10B981] p-5 transition-colors"
                >
                  <div className="text-xs text-slate-500 mb-1.5">
                    {rel.category} · {rel.clauseCount} clauses
                  </div>
                  <div className="font-display font-bold text-sm text-[#0F172A] group-hover:text-[#059669] flex items-center justify-between gap-2">
                    <span>{rel.title}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#10B981] shrink-0" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        templateSlug={template.slug}
        templateTitle={template.title}
        initialPlan={checkoutPlan}
      />
    </div>
  );
}
