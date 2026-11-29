import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, FileText, Search, ShieldCheck } from 'lucide-react';
import {
  CONTRACT_TEMPLATES,
  TEMPLATE_CATEGORIES,
  TemplateCategory,
} from '../data/templates';
import { useCurrency } from '../context/CurrencyContext';
import { useUnlock } from '../context/UnlockContext';
import { CurrencySelector } from '../components/CurrencySelector';
import { CheckoutModal } from '../components/CheckoutModal';

export function HomePage() {
  const { formatFromUsd, selectedCurrency } = useCurrency();
  const { isProPass } = useUnlock();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | TemplateCategory>('All');
  const [proModalOpen, setProModalOpen] = useState(false);

  useEffect(() => {
    document.title = 'ContractCraft – Instant Legal & Business Document Generator';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Draft custom contracts, NDAs, leases, and business agreements in minutes with live multi-currency pricing and instant PDF & Word export.'
      );
    }
  }, []);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CONTRACT_TEMPLATES.filter((t) => {
      const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
      const matchesQuery =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  const singlePrice = formatFromUsd(19);
  const proPrice = formatFromUsd(39);
  const singleKes = formatFromUsd(19, 'KES');
  const proKes = formatFromUsd(39, 'KES');

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
                <span>12 Lawyer-Structured Templates</span>
                <span aria-hidden="true">·</span>
                <span>Live Clause Preview</span>
                <span aria-hidden="true">·</span>
                <span>PDF &amp; Word Export</span>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-[#0F172A] leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
              >
                Executive-grade legal agreements drafted in minutes.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Built for freelancers, landlords, agencies, and small business owners. Customize clear numbered clauses in real time, convert fees across every world currency, and download unwatermarked PDF &amp; Word files.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <a
                  href="#templates"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white font-semibold text-sm transition-colors whitespace-nowrap"
                >
                  <span>Browse 12 Templates</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => navigate('/templates/freelance-service-agreement')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0F172A] font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Try Live Builder</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[320px] rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-slate-200">
                  <FileText className="w-10 h-10 text-[#0F172A] mb-3" />
                  <p className="font-display text-sm font-semibold text-[#0F172A]">
                    ContractCraft Document Studio
                  </p>
                </div>
                <img
                  src="/src/assets/images/hero_executive_desk_1795943018622.jpg"
                  alt="Printed business agreement and matte black pen on a sunlit executive walnut desk"
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Proof Strip */}
          <div className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">12</div>
              <div className="text-xs text-slate-500 mt-1">High-demand legal &amp; business templates</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">150+</div>
              <div className="text-xs text-slate-500 mt-1">Global currencies with live FX rates</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">3 min</div>
              <div className="text-xs text-slate-500 mt-1">Average customization time to export</div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
                PDF + .DOC
              </div>
              <div className="text-xs text-slate-500 mt-1">Client-side official &amp; editable downloads</div>
            </div>
          </div>
        </div>
      </section>

      {/* Searchable 12-Template Directory */}
      <section id="templates" className="py-16 lg:py-20 bg-slate-50/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Document Templates Directory
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
                Select any agreement below to open the real-time split-screen builder with tailored legal clauses and instant export.
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full lg:w-80 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search NDA, lease, freelance, loan..."
                aria-label="Search document templates"
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#10B981]"
              />
            </div>
          </div>

          {/* Interactive Category Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl w-fit mb-8">
            {TEMPLATE_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#0F172A] text-white'
                      : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Templates Grid */}
          {filteredTemplates.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
              <p className="text-sm font-medium text-[#0F172A]">
                No templates matched &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="mt-4 px-4 py-2 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template) => (
                <Link
                  key={template.slug}
                  to={`/templates/${template.slug}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between hover:border-[#10B981] transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                      <span>{template.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{template.clauseCount} clauses</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{template.estimatedMinutes} min</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#0F172A] group-hover:text-[#059669] transition-colors">
                      {template.title}
                    </h3>

                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {template.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#0F172A]">
                    <span>Customize Agreement</span>
                    <ArrowRight className="w-4 h-4 text-[#10B981] group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              How ContractCraft Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              No legal jargon guesswork or slow back-and-forth emails. Draft, verify, and export in three straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-2xl border border-slate-200 p-7 bg-white">
              <div className="text-xs font-semibold text-[#059669] mb-2">01. Customize</div>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Fill 6–8 Guided Inputs
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Enter party names, governing country, scope of work, and fees. Use our built-in currency converter for cross-border deals.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-7 bg-white">
              <div className="text-xs font-semibold text-[#059669] mb-2">02. Preview Live</div>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Inspect Opening Clauses Free
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Watch your exact parties, dates, and payment terms populate live in Clauses 1–3 before choosing single-document or Pro access.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-7 bg-white">
              <div className="text-xs font-semibold text-[#059669] mb-2">03. Unlock &amp; Export</div>
              <h3 className="font-display text-lg font-bold text-[#0F172A]">
                Instant PDF &amp; Editable Word
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Pay securely via M-Pesa Pochi la Biashara or card in your local currency and immediately download Official PDF and Word (.doc) files.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Global Pricing Section */}
      <section id="pricing" className="py-16 lg:py-20 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Simple, Transparent Global Pricing
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                Automatically converted to your local currency using live exchange rates.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-medium text-slate-500">Display currency:</span>
              <CurrencySelector variant="compact" align="right" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl">
            {/* Option A: Single Document */}
            <div className="rounded-2xl border border-slate-200 bg-white p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  For one-off agreements &amp; client deals
                </div>
                <h3 className="font-display text-xl font-bold text-[#0F172A] mt-1">
                  Option A: Single Document Download
                </h3>

                <div className="mt-5 flex items-baseline gap-2.5">
                  <span className="font-display text-4xl font-bold text-[#0F172A] tabular-nums">
                    {singlePrice}
                  </span>
                  <span className="text-sm text-slate-500">one-time</span>
                </div>
                {selectedCurrency !== 'KES' && (
                  <p className="mt-1 text-xs text-slate-500 tabular-nums">
                    M-Pesa Pochi la Biashara equivalent: {singleKes} ($19 USD)
                  </p>
                )}

                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>Unlock all clauses &amp; official signature blocks</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>Instant Official PDF download (zero watermark)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>Instant Editable Word (.doc) download</span>
                  </li>
                </ul>
              </div>

              <a
                href="#templates"
                className="mt-8 w-full py-3.5 px-5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white font-semibold text-sm text-center transition-colors"
              >
                Choose a Template ({singlePrice})
              </a>
            </div>

            {/* Option B: Unlimited Pro Pass */}
            <div className="rounded-2xl border border-[#0F172A] bg-[#0F172A] text-white p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-semibold text-emerald-300">
                  For agencies, landlords &amp; active founders
                </div>
                <h3 className="font-display text-xl font-bold text-white mt-1">
                  Option B: Unlimited Pro Pass
                </h3>

                <div className="mt-5 flex items-baseline gap-2.5">
                  <span className="font-display text-4xl font-bold text-white tabular-nums">
                    {proPrice}
                  </span>
                  <span className="text-sm text-slate-300">/ month</span>
                </div>
                {selectedCurrency !== 'KES' && (
                  <p className="mt-1 text-xs text-slate-300 tabular-nums">
                    M-Pesa Pochi la Biashara equivalent: {proKes}/mo ($39 USD/mo)
                  </p>
                )}

                <ul className="mt-6 space-y-3 text-sm text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>Unlimited access to all 12 legal &amp; business templates</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>Unlimited PDF &amp; Editable Word (.doc) exports</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[#10B981] shrink-0" />
                    <span>Priority clause &amp; jurisdiction template updates</span>
                  </li>
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isProPass) {
                    navigate('/templates/freelance-service-agreement');
                  } else {
                    setProModalOpen(true);
                  }
                }}
                className="mt-8 w-full py-3.5 px-5 rounded-xl bg-white hover:bg-slate-100 text-[#0F172A] font-semibold text-sm text-center transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#059669]" />
                <span>
                  {isProPass
                    ? 'Pro Pass Active — Open Any Template'
                    : `Activate Pro Pass (${proPrice}/mo)`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <CheckoutModal
        isOpen={proModalOpen}
        onClose={() => setProModalOpen(false)}
        templateSlug="freelance-service-agreement"
        templateTitle="Unlimited Pro Pass (All 12 Templates)"
        initialPlan="pro"
      />
    </div>
  );
}
