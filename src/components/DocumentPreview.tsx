import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Lock,
  MessageSquareText,
  PenTool,
  Receipt,
} from 'lucide-react';
import { ContractTemplate, DocumentClause } from '../data/templates';
import { UnlockPlan } from '../context/UnlockContext';
import { useSavedDocuments } from '../context/SavedDocumentsContext';
import { downloadEditableWord, downloadOfficialPdf } from '../utils/exportDocument';
import { DigitalSignatureData, SignatureModal } from './SignatureModal';
import { InvoiceGeneratorModal } from './InvoiceGeneratorModal';
import { ClientScriptsDrawer } from './ClientScriptsDrawer';
import { PaywallUnlockCard } from './PaywallUnlockCard';

interface DocumentPreviewProps {
  template: ContractTemplate;
  values: Record<string, string>;
  clauses: DocumentClause[];
  isUnlocked: boolean;
  onOpenCheckout?: (plan: UnlockPlan) => void;
}

const REDACTED_BLUR_PLACEHOLDERS = [
  {
    num: 2,
    heading: 'Payment Terms, Invoicing & Late Settlement',
    line1: 'Compensation milestones, deposit disbursement timing, and statutory settlement obligations remain protected under standard commercial terms between the named contracting parties.',
    line2: 'Any disputed line items shall be communicated in writing prior to the settlement deadline without withholding undisputed portions.',
  },
  {
    num: 3,
    heading: 'Intellectual Property, Confidentiality & Ownership',
    line1: 'All proprietary assets, pre-existing frameworks, deliverables, and confidential disclosures remain governed by conditional assignment upon cleared settlement.',
    line2: 'Unauthorized reproduction, transfer, or third-party disclosure prior to full satisfaction is strictly prohibited under applicable law.',
  },
  {
    num: 4,
    heading: 'Termination, Kill Fee & Dispute Resolution',
    line1: 'Either party may exercise written termination subject to the agreed notice window and proportional compensation for all completed work and committed resources.',
    line2: 'Any dispute arising under this instrument shall proceed to formal mediation and binding adjudication within the designated governing jurisdiction.',
  },
  {
    num: 5,
    heading: 'Limitation of Liability, Indemnity & Execution',
    line1: 'Aggregate contractual liability is capped in accordance with the agreed consideration, excluding willful misconduct or statutory obligations.',
    line2: 'Electronic signatures and verified digital certificates carry full evidentiary effect equivalent to handwritten execution.',
  },
];

function computeFifteenPercentTeaser(clauses: DocumentClause[]): {
  clause: DocumentClause | null;
  truncated: boolean;
} {
  if (clauses.length === 0) return { clause: null, truncated: false };
  const totalChars = clauses.reduce((sum, c) => sum + c.heading.length + c.body.length, 0);
  const budget = Math.max(140, Math.round(totalChars * 0.15));
  const first = clauses[0];

  if (first.body.length <= budget) {
    return { clause: first, truncated: clauses.length > 1 };
  }

  const sliced = first.body.slice(0, budget);
  const lastSpace = sliced.lastIndexOf(' ');
  const cleanCut = lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced;

  return {
    clause: {
      number: first.number,
      heading: first.heading,
      body: `${cleanCut}...`,
    },
    truncated: true,
  };
}

export function DocumentPreview({
  template,
  values,
  clauses,
  isUnlocked,
}: DocumentPreviewProps) {
  const { saveDocument } = useSavedDocuments();
  const parties = template.getPartiesSummary(values);

  const [digitalSignature, setDigitalSignature] = useState<DigitalSignatureData | null>(null);
  const [signModalOpen, setSignModalOpen] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [scriptsDrawerOpen, setScriptsDrawerOpen] = useState(false);
  const [copiedFullText, setCopiedFullText] = useState(false);

  const teaser = useMemo(() => computeFifteenPercentTeaser(clauses), [clauses]);

  const handleExportPdf = () => {
    if (!isUnlocked) return;
    saveDocument({
      slug: template.slug,
      title: template.title,
      partyA: parties.partyA,
      partyB: parties.partyB,
      effectiveDate: parties.effectiveDate,
      jurisdiction: parties.jurisdiction,
      values,
      unlocked: true,
      lastExportedFormat: 'pdf',
    });
    downloadOfficialPdf(template, values, clauses, digitalSignature);
  };

  const handleExportWord = () => {
    if (!isUnlocked) return;
    saveDocument({
      slug: template.slug,
      title: template.title,
      partyA: parties.partyA,
      partyB: parties.partyB,
      effectiveDate: parties.effectiveDate,
      jurisdiction: parties.jurisdiction,
      values,
      unlocked: true,
      lastExportedFormat: 'doc',
    });
    downloadEditableWord(template, values, clauses, digitalSignature);
  };

  const handleCopyFullText = async () => {
    if (!isUnlocked) return;
    const header = `${template.title.toUpperCase()}\nEffective Date: ${parties.effectiveDate}\nJurisdiction: ${parties.jurisdiction}\n${template.partyALabel}: ${parties.partyA}\n${template.partyBLabel}: ${parties.partyB}\n`;
    const body = clauses
      .map((c) => `${c.number}. ${c.heading}\n${c.body}`)
      .join('\n\n');
    const fullText = `${header}\n${body}`;

    try {
      await navigator.clipboard.writeText(fullText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = fullText;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedFullText(true);
    setTimeout(() => setCopiedFullText(false), 2400);
  };

  return (
    <div className="space-y-4">
      {/* Unlocked Power Action Bar (strictly hidden until payment is verified) */}
      {isUnlocked && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
              <div>
                <div className="text-sm font-semibold text-[#0F172A]">
                  Document Unlocked &amp; Ready for Export
                </div>
                <div className="text-xs text-slate-600">
                  {digitalSignature
                    ? `Digitally signed by ${digitalSignature.signerName} · ID: ${digitalSignature.verificationId}`
                    : 'Sign digitally, generate a matching deposit invoice, copy text, or export PDF & Word.'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Official PDF</span>
              </button>
              <button
                type="button"
                onClick={handleExportWord}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Download Editable Word (.doc)</span>
              </button>
            </div>
          </div>

          {/* Unlocked Revenue, Copy & Execution Tools */}
          <div className="pt-3 border-t border-emerald-200/80 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyFullText}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedFullText ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>Copied Full Text</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#059669]" />
                  <span>Copy Text</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSignModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <PenTool className="w-3.5 h-3.5 text-[#059669]" />
              <span>{digitalSignature ? 'Update Digital Signature' : 'Sign Document'}</span>
            </button>

            <button
              type="button"
              onClick={() => setInvoiceModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Receipt className="w-3.5 h-3.5 text-[#059669]" />
              <span>Generate Matching Invoice</span>
            </button>

            <button
              type="button"
              onClick={() => setScriptsDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0F172A] transition-colors whitespace-nowrap cursor-pointer"
            >
              <MessageSquareText className="w-3.5 h-3.5 text-[#059669]" />
              <span>Client Scripts</span>
            </button>
          </div>
        </div>
      )}

      {/* Official Legal Paper Container */}
      <div className="relative rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        {/* Document Header Strip */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium text-[#0F172A]">
            Live Document Preview · {clauses.length} Clauses
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            {isUnlocked ? (
              <span className="text-[#059669]">Full Unredacted Copy</span>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span>15% Free Teaser · 85% Locked</span>
              </>
            )}
          </span>
        </div>

        {/* Paper Sheet */}
        <div className="p-6 sm:p-10 font-serif text-[#0F172A] space-y-6">
          {/* Official Header */}
          <div className="border-t-4 border-[#0F172A] pt-5 pb-4 border-b border-slate-200">
            <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#0F172A] uppercase">
              {template.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-xs text-slate-500">
              <span>Effective Date: {parties.effectiveDate}</span>
              <span aria-hidden="true">·</span>
              <span>Jurisdiction: {parties.jurisdiction}</span>
            </div>
          </div>

          {/* Parties Table */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 font-sans text-xs sm:text-sm space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-semibold text-slate-600">
                {template.partyALabel}:
              </span>
              <span className="sm:col-span-8 font-medium text-[#0F172A]">
                {parties.partyA}
              </span>
            </div>
            <div className="border-t border-slate-200/80 pt-2 grid grid-cols-1 sm:grid-cols-12 gap-1">
              <span className="sm:col-span-4 font-semibold text-slate-600">
                {template.partyBLabel}:
              </span>
              <span className="sm:col-span-8 font-medium text-[#0F172A]">
                {parties.partyB}
              </span>
            </div>
          </div>

          {!isUnlocked ? (
            /* STRICT LOCKED MODE: First ~15% Teaser ONLY + Blurred Redacted Placeholder 85% (zero raw text in DOM) */
            <>
              {teaser.clause && (
                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                    {teaser.clause.number}. {teaser.clause.heading}
                  </h3>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
                    {teaser.clause.body}
                  </p>
                </div>
              )}

              <div
                className="relative pt-2 min-h-[640px]"
                onCopy={(e) => e.preventDefault()}
                onCut={(e) => e.preventDefault()}
                onContextMenu={(e) => e.preventDefault()}
              >
                {/* Redacted Placeholder Skeleton (NO actual generated text in DOM before unlock) */}
                <div
                  aria-hidden="true"
                  className="space-y-6 blur-md select-none pointer-events-none opacity-65"
                >
                  {REDACTED_BLUR_PLACEHOLDERS.map((block) => (
                    <div key={block.num} className="space-y-2">
                      <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                        {block.num}. {block.heading}
                      </h3>
                      <p className="text-sm leading-relaxed text-slate-700">
                        {block.line1}
                      </p>
                      <p className="text-sm leading-relaxed text-slate-700">
                        {block.line2}
                      </p>
                    </div>
                  ))}

                  {/* Redacted Signature Placeholder */}
                  <div className="pt-6 mt-6 border-t border-slate-300 space-y-5">
                    <p className="text-xs font-bold text-[#0F172A]">
                      IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 font-sans">
                      <div className="space-y-3">
                        <div className="h-10 border-b border-slate-400" />
                        <div className="text-xs text-slate-500">Authorized Signatory A</div>
                      </div>
                      <div className="space-y-3">
                        <div className="h-10 border-b border-slate-400" />
                        <div className="text-xs text-slate-500">Authorized Signatory B</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Inline Paywall Card directly over the blurred 85% section */}
                <div className="absolute inset-0 z-10 flex items-center justify-center p-3 sm:p-6 bg-white/45 backdrop-blur-md">
                  <div className="w-full max-w-lg">
                    <PaywallUnlockCard
                      templateSlug={template.slug}
                      heading="Unlock Full Response"
                      subtitle={`Unlock Clauses 2–${clauses.length}, digital e-signatures, matching deposit invoice, and instant PDF & Word downloads.`}
                    />
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* UNLOCKED MODE: Full unredacted document + signature block + verification certificate */
            <>
              <p className="text-sm sm:text-[15px] leading-relaxed italic text-slate-700">
                This {template.title} (&ldquo;Agreement&rdquo;) is entered into as of{' '}
                <span className="font-semibold not-italic text-[#0F172A]">
                  {parties.effectiveDate}
                </span>
                , by and between{' '}
                <span className="font-semibold not-italic text-[#0F172A]">{parties.partyA}</span>{' '}
                (&ldquo;{template.partyALabel}&rdquo;) and{' '}
                <span className="font-semibold not-italic text-[#0F172A]">{parties.partyB}</span>{' '}
                (&ldquo;{template.partyBLabel}&rdquo;), collectively referred to as the &ldquo;Parties.&rdquo;
              </p>

              <div className="space-y-5">
                {clauses.map((clause) => (
                  <div key={clause.number} className="space-y-1.5">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F172A]">
                      {clause.number}. {clause.heading}
                    </h3>
                    <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
                      {clause.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* Signature Block */}
              <div className="pt-6 mt-6 border-t border-slate-300 space-y-6">
                <p className="text-xs sm:text-sm font-bold text-[#0F172A]">
                  IN WITNESS WHEREOF, the Parties have executed this Agreement as of the Effective Date.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 font-sans">
                  <div className="space-y-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {template.partyALabel}
                    </div>
                    <div className="h-12 flex items-end">
                      {digitalSignature?.signerRole === 'partyA' &&
                        digitalSignature.signatureImageDataUrl && (
                          <img
                            src={digitalSignature.signatureImageDataUrl}
                            alt="Party A Digital Signature"
                            className="h-12 object-contain"
                          />
                        )}
                    </div>
                    <div className="border-t border-slate-400 pt-1.5 text-xs text-slate-600">
                      Signature · {parties.partyA}
                    </div>
                    <div className="border-b border-slate-300 pb-1 text-xs text-slate-600">
                      {digitalSignature?.signerRole === 'partyA'
                        ? `${digitalSignature.signerName} · ${digitalSignature.signerTitle}`
                        : 'Printed Name, Title & Date'}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {template.partyBLabel}
                    </div>
                    <div className="h-12 flex items-end">
                      {digitalSignature?.signerRole === 'partyB' &&
                        digitalSignature.signatureImageDataUrl && (
                          <img
                            src={digitalSignature.signatureImageDataUrl}
                            alt="Party B Digital Signature"
                            className="h-12 object-contain"
                          />
                        )}
                    </div>
                    <div className="border-t border-slate-400 pt-1.5 text-xs text-slate-600">
                      Signature · {parties.partyB}
                    </div>
                    <div className="border-b border-slate-300 pb-1 text-xs text-slate-600">
                      {digitalSignature?.signerRole === 'partyB'
                        ? `${digitalSignature.signerName} · ${digitalSignature.signerTitle}`
                        : 'Printed Name, Title & Date'}
                    </div>
                  </div>
                </div>

                {/* Digital Signature Verification Certificate Footer */}
                {digitalSignature && (
                  <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-4 font-sans space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#065F46]">
                      <span>DIGITAL SIGNATURE VERIFICATION CERTIFICATE</span>
                    </div>
                    <div className="text-xs text-[#0F172A]">
                      Signed by <span className="font-semibold">{digitalSignature.signerName}</span> ({digitalSignature.signerTitle}) ·{' '}
                      <span className="tabular-nums">{digitalSignature.signedAtDisplay}</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-600 tabular-nums">
                      Document Verification ID: {digitalSignature.verificationId} · UTC: {digitalSignature.signedAtIso}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Export Buttons (strictly hidden when locked) */}
      {isUnlocked && (
        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={handleCopyFullText}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold transition-colors cursor-pointer"
          >
            {copiedFullText ? (
              <>
                <Check className="w-4 h-4 text-[#10B981]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#059669]" />
                <span>Copy Text</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSignModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold transition-colors cursor-pointer"
          >
            <PenTool className="w-4 h-4 text-[#059669]" />
            <span>{digitalSignature ? 'Signed ✓' : 'Sign Document'}</span>
          </button>
          <button
            type="button"
            onClick={() => setInvoiceModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0F172A] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Receipt className="w-4 h-4 text-[#059669]" />
            <span>Matching Invoice</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Official PDF</span>
          </button>
          <button
            type="button"
            onClick={handleExportWord}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            <span>Download Editable Word (.doc)</span>
          </button>
        </div>
      )}

      {/* Unlocked Modals & Drawers — only mounted when unlocked */}
      {isUnlocked && (
        <>
          <SignatureModal
            isOpen={signModalOpen}
            onClose={() => setSignModalOpen(false)}
            partyALabel={template.partyALabel}
            partyAName={parties.partyA}
            partyBLabel={template.partyBLabel}
            partyBName={parties.partyB}
            existingSignature={digitalSignature}
            onApplySignature={(sig) => setDigitalSignature(sig)}
          />

          <InvoiceGeneratorModal
            isOpen={invoiceModalOpen}
            onClose={() => setInvoiceModalOpen(false)}
            template={template}
            values={values}
          />

          <ClientScriptsDrawer
            isOpen={scriptsDrawerOpen}
            onClose={() => setScriptsDrawerOpen(false)}
            template={template}
            values={values}
          />
        </>
      )}
    </div>
  );
}
