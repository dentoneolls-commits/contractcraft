import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Lock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { JURISDICTION_PROFILES } from '../data/jurisdictions';
import { useUnlock } from '../context/UnlockContext';
import { PaywallUnlockCard } from '../components/PaywallUnlockCard';
import { ContractRedFlagItem, downloadCounterClausesPdf } from '../utils/exportDocument';

interface ScanResult {
  overallRiskScore: string;
  summary: string;
  redFlags: ContractRedFlagItem[];
}

const SAMPLE_RISKY_FREELANCE = `FREELANCE SERVICES AGREEMENT
1. Scope & Revisions: Contractor agrees to design and build Client's web platform and provide unlimited revisions at no extra cost until Client is 100% satisfied.
2. Intellectual Property: All ideas, pre-existing code libraries, templates, and work product conceived by Contractor automatically become Client's exclusive property upon creation, regardless of whether invoices have been paid.
3. Payment & Termination: Client shall pay Net 90 days after final launch. Client may terminate this agreement immediately at any time without cause and owes zero fees for partially completed milestones.
4. Indemnity: Contractor agrees to unlimited personal liability and indemnifies Client for all consequential damages, lost profits, and third-party claims without cap.`;

const SAMPLE_RISKY_LEASE = `RESIDENTIAL RENTAL AGREEMENT
1. Deposit: Tenant shall pay a non-refundable security deposit of 2 months' rent which Landlord may retain at sole discretion upon move-out without itemized receipts.
2. Entry & Repairs: Landlord may enter the premises at any hour without prior notice. Tenant is solely responsible for all structural, roofing, plumbing, and major appliance repairs regardless of cause.
3. Fees & Renewal: This lease automatically renews for another 12 months unless Tenant gives 90 days' certified written notice, and late rent incurs a 25% compounding weekly penalty.`;

const REDACTED_SCAN_PLACEHOLDERS = [
  {
    id: 'p1',
    label: 'Red Flag · High Risk — Intellectual Property & Assignment',
    excerpt: '"All deliverables and pre-existing frameworks transfer upon creation regardless of settlement status..."',
    counter: 'Balanced replacement clause protecting pre-existing IP and conditioning assignment on cleared final payment.',
  },
  {
    id: 'p2',
    label: 'Red Flag · High Risk — Termination & Unpaid Milestones',
    excerpt: '"Client may terminate without cause and owes zero fees for partially completed deliverables..."',
    counter: 'Fair 14-day written termination notice with kill-fee compensation for all completed work to date.',
  },
  {
    id: 'p3',
    label: 'Amber Warning · Moderate Risk — Liability & Indemnification Cap',
    excerpt: '"Provider accepts uncapped consequential damages and personal indemnity for third-party claims..."',
    counter: 'Mutual limitation of liability capped at total fees actually paid under this agreement.',
  },
];

export function ContractScannerPage() {
  const { isTemplateUnlocked } = useUnlock();

  const [contractText, setContractText] = useState('');
  const [country, setCountry] = useState('Kenya');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [copiedFlagId, setCopiedFlagId] = useState<string | null>(null);
  const [copiedAllAudit, setCopiedAllAudit] = useState(false);

  const isUnlocked = isTemplateUnlocked('contract-scanner');

  useEffect(() => {
    document.title = 'AI Red-Flag Contract Scanner | ContractCraft';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const teaserSummary = useMemo(() => {
    if (!result) return '';
    const fullLen =
      result.summary.length +
      result.redFlags.reduce(
        (sum, f) => sum + f.explanation.length + f.saferCounterClause.length,
        0
      );
    const budget = Math.max(90, Math.min(result.summary.length, Math.round(fullLen * 0.15)));
    if (result.summary.length <= budget) return result.summary;
    const cut = result.summary.slice(0, budget);
    const lastSpace = cut.lastIndexOf(' ');
    return `${lastSpace > 40 ? cut.slice(0, lastSpace) : cut}...`;
  }, [result]);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contractText.trim().length < 40) {
      setErrorMsg('Please paste at least 40 characters of contract or lease text to scan.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch('/api/scan-contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contractText, country }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to scan contract.');
      }

      setResult(data as ScanResult);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to scan contract right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyClause = async (id: string, text: string) => {
    if (!isUnlocked) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedFlagId(id);
    setTimeout(() => setCopiedFlagId(null), 2200);
  };

  const handleCopyFullAudit = async () => {
    if (!isUnlocked || !result) return;
    const text = [
      `CONTRACT RISK AUDIT (${result.overallRiskScore})`,
      result.summary,
      '',
      ...result.redFlags.map(
        (f, idx) =>
          `${idx + 1}. [${f.severity.toUpperCase()}] ${f.category}\nRisk Clause: "${f.clauseExcerpt}"\nWhy It's Risky: ${f.explanation}\nSafer Counter-Clause: ${f.saferCounterClause}`
      ),
    ].join('\n\n');

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedAllAudit(true);
    setTimeout(() => setCopiedAllAudit(false), 2200);
  };

  return (
    <div className="bg-slate-50/50 min-h-screen">
      {/* Page Header */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="max-w-3xl space-y-3">
            <div className="text-xs font-semibold text-[#059669]">
              Inbound Contract Risk Audit
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
              Scan a Contract You Received
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Received an agreement or lease from a client, agency, or landlord? Paste it below to detect hidden traps, IP theft clauses, unlimited revisions, and unfair termination terms—then unlock balanced counter-clauses.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Inbound Contract Input */}
          <form
            onSubmit={handleScan}
            className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4 lg:sticky lg:top-20"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-[#0F172A]">
                Paste Inbound Agreement
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {contractText.length.toLocaleString()} chars
              </span>
            </div>

            {/* Quick Sample Loaders */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setContractText(SAMPLE_RISKY_FREELANCE);
                  setErrorMsg('');
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-[#0F172A] transition-colors cursor-pointer"
              >
                Load Risky Client Contract
              </button>
              <button
                type="button"
                onClick={() => {
                  setContractText(SAMPLE_RISKY_LEASE);
                  setErrorMsg('');
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-[#0F172A] transition-colors cursor-pointer"
              >
                Load One-Sided Lease
              </button>
            </div>

            <div>
              <label
                htmlFor="scanner-country"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Your Country / Governing Jurisdiction
              </label>
              <select
                id="scanner-country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-[#0F172A] focus:outline-none focus:border-[#10B981]"
              >
                {JURISDICTION_PROFILES.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.flag} {j.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="scanner-contract-text"
                className="block text-xs font-semibold text-[#0F172A] mb-1.5"
              >
                Contract / Lease Text
              </label>
              <textarea
                id="scanner-contract-text"
                rows={11}
                value={contractText}
                onChange={(e) => {
                  setContractText(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="Paste the clauses or full agreement you were asked to sign..."
                className="w-full p-3.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-[#0F172A] leading-relaxed placeholder:text-slate-400 focus:outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 font-medium">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-5 rounded-xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-[#0F172A] hover:text-white font-semibold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Scanning Clauses for Red Flags...' : 'Scan Contract for Red Flags'}</span>
            </button>
          </form>

          {/* Right Panel: Strict 15% Teaser + Blurred 85% Paywall Overlay */}
          <div className="lg:col-span-7 space-y-6">
            {!result && !loading && (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
                <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="font-display text-lg font-bold text-[#0F172A]">
                  Ready to Audit Your Inbound Contract
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Paste any agreement on the left (or load one of the sample risky contracts) and click <strong>Scan Contract for Red Flags</strong> to check its risk score.
                </p>
              </div>
            )}

            {loading && (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-4 animate-pulse">
                <div className="h-6 bg-slate-200 rounded w-1/3" />
                <div className="h-4 bg-slate-100 rounded w-5/6" />
                <div className="h-28 bg-red-50/70 rounded-xl border border-red-100" />
                <div className="h-28 bg-amber-50/70 rounded-xl border border-amber-100" />
              </div>
            )}

            {result && !loading && !isUnlocked && (
              /* STRICT LOCKED MODE: 15% Teaser ONLY + Blurred Redacted Placeholder 85% (zero raw scan clauses/counter-clauses in DOM) */
              <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
                <div className="p-6 border-b border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle
                        className={`w-5 h-5 ${
                          result.overallRiskScore === 'High Risk'
                            ? 'text-red-600'
                            : result.overallRiskScore === 'Moderate Risk'
                            ? 'text-amber-600'
                            : 'text-[#059669]'
                        }`}
                      />
                      <span className="font-display text-lg font-bold text-[#0F172A]">
                        Assessment: {result.overallRiskScore}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 tabular-nums">
                      <Lock className="w-3.5 h-3.5" />
                      {result.redFlags.length} risky clauses detected · 15% teaser
                    </span>
                  </div>

                  {/* 15% Free Teaser Summary */}
                  <p className="text-sm text-slate-700 leading-relaxed">{teaserSummary}</p>
                </div>

                {/* Blurred 85% Section with Redacted DOM Placeholders + Inline Paywall */}
                <div
                  className="relative p-6 min-h-[650px]"
                  onCopy={(e) => e.preventDefault()}
                  onCut={(e) => e.preventDefault()}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <div
                    aria-hidden="true"
                    className="space-y-4 blur-md select-none pointer-events-none opacity-65"
                  >
                    {REDACTED_SCAN_PLACEHOLDERS.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-red-200 bg-red-50/50 p-5 space-y-2.5"
                      >
                        <div className="text-xs font-bold uppercase tracking-wide text-red-700">
                          {item.label}
                        </div>
                        <div className="text-xs italic text-slate-700 bg-white/80 border border-slate-200 rounded-lg p-3">
                          {item.excerpt}
                        </div>
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-[#065F46]">
                          {item.counter}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Inline Unlock Full Response Card directly over the blurred section */}
                  <div className="absolute inset-0 z-10 flex items-center justify-center p-3 sm:p-6 bg-white/45 backdrop-blur-md">
                    <div className="w-full max-w-lg">
                      <PaywallUnlockCard
                        templateSlug="contract-scanner"
                        heading="Unlock Full Response"
                        subtitle={`Reveal all ${result.redFlags.length} flagged clauses, safer counter-clauses tailored to ${country}, copy controls, and Redline PDF export.`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {result && !loading && isUnlocked && (
              /* UNLOCKED MODE: Full Red-Flag Cards + Safer Counter-Clauses + Copy & Redline PDF Export */
              <div className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle
                        className={`w-5 h-5 ${
                          result.overallRiskScore === 'High Risk'
                            ? 'text-red-600'
                            : result.overallRiskScore === 'Moderate Risk'
                            ? 'text-amber-600'
                            : 'text-[#059669]'
                        }`}
                      />
                      <span className="font-display text-lg font-bold text-[#0F172A]">
                        Assessment: {result.overallRiskScore}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyFullAudit}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
                      >
                        {copiedAllAudit ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#10B981]" />
                            <span>Copied Audit</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#059669]" />
                            <span>Copy Full Text</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          downloadCounterClausesPdf(
                            result.overallRiskScore,
                            result.summary,
                            result.redFlags
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Redline PDF</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{result.summary}</p>
                </div>

                <div className="space-y-4">
                  <h3 className="font-display text-base font-bold text-[#0F172A]">
                    Detected Risky Clauses &amp; Safer Counter-Clauses ({result.redFlags.length})
                  </h3>

                  {result.redFlags.map((flag, idx) => {
                    const isHigh = flag.severity === 'high';
                    const fid = flag.id || String(idx);
                    const isCopied = copiedFlagId === fid;

                    return (
                      <div
                        key={fid}
                        className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                      >
                        <div
                          className={`p-5 space-y-2.5 ${
                            isHigh ? 'bg-red-50/60' : 'bg-amber-50/60'
                          }`}
                        >
                          <span
                            className={`text-xs font-bold uppercase tracking-wide ${
                              isHigh ? 'text-red-700' : 'text-amber-800'
                            }`}
                          >
                            {isHigh ? 'Red Flag · High Risk' : 'Amber Warning · Moderate Risk'} —{' '}
                            {flag.category}
                          </span>

                          <blockquote className="text-xs italic text-slate-700 bg-white/85 border border-slate-200/80 rounded-lg p-3">
                            &ldquo;{flag.clauseExcerpt}&rdquo;
                          </blockquote>

                          <p className="text-xs sm:text-sm text-[#0F172A] leading-relaxed">
                            {flag.explanation}
                          </p>
                        </div>

                        <div className="p-5 bg-emerald-50/35 border-t border-slate-200 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#065F46]">
                              Safer Counter-Clause #{idx + 1} · {flag.category}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyClause(fid, flag.saferCounterClause)}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F172A] text-white text-xs font-semibold cursor-pointer"
                            >
                              {isCopied ? (
                                <>
                                  <Check className="w-3 h-3 text-[#10B981]" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy Clause</span>
                                </>
                              )}
                            </button>
                          </div>
                          <p className="font-serif text-sm text-[#0F172A] leading-relaxed">
                            {flag.saferCounterClause}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
