import React, { useEffect, useState } from 'react';
import { Check, Copy, Mail, MessageSquare, X } from 'lucide-react';
import { ContractTemplate } from '../data/templates';
import { formatCurrencyAmount } from '../data/currencies';

interface ClientScriptsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  template: ContractTemplate;
  values: Record<string, string>;
}

export function ClientScriptsDrawer({
  isOpen,
  onClose,
  template,
  values,
}: ClientScriptsDrawerProps) {
  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const parties = template.getPartiesSummary(values);
  const currency = values.contractCurrency || 'USD';
  const rawFee = parseFloat(values.totalFee || '1500') || 1500;
  const fullFeeText = `${formatCurrencyAmount(rawFee, currency)} (${currency})`;
  const depositText = `${formatCurrencyAmount(rawFee * 0.5, currency)} (${currency})`;

  const scripts = [
    {
      id: 'deposit',
      title: '1. Asking for the Upfront Deposit',
      subtitle: 'Send immediately alongside your signed contract & 50% deposit invoice',
      whatsapp: `Hi ${parties.partyA}, great speaking with you! I’ve prepared our ${template.title} for ${fullFeeText}. Please review and sign the attached agreement, and settle the 50% upfront deposit of ${depositText} using the matching invoice attached so we can lock in your kickoff date (${parties.effectiveDate}). Thank you! — ${parties.partyB}`,
      email: `Subject: ${template.title} + Kickoff Deposit Invoice (${parties.partyA} / ${parties.partyB})\n\nHi ${parties.partyA},\n\nI’m excited to get started on our engagement. Attached is our formal ${template.title} outlining the agreed scope, timeline, and total fee of ${fullFeeText}.\n\nTo confirm your kickoff slot for ${parties.effectiveDate}, please return a signed copy of the agreement together with the 50% upfront deposit of ${depositText} as detailed on the attached invoice.\n\nWarm regards,\n${parties.partyB}`,
    },
    {
      id: 'scope',
      title: '2. Declining Unpaid Extra Work (Scope Creep)',
      subtitle: 'Polite boundary referencing Clause 1 with a Change Order option',
      whatsapp: `Hi ${parties.partyA}, thanks for sharing this new request! Under Clause 1 of our ${template.title}, our agreed scope covers the deliverables already listed. I’d be happy to add this extra work via a quick Change Order quote so we keep our main deadline on track—shall I send over the updated estimate? — ${parties.partyB}`,
      email: `Subject: Additional Scope Request – Change Order Proposal\n\nHi ${parties.partyA},\n\nThank you for sending over these additional requirements.\n\nPer Clause 1 and Clause 2 of our ${template.title}, the current fee (${fullFeeText}) covers the deliverables originally scoped. To accommodate these new additions without delaying our primary milestones, I can prepare a brief Change Order with the revised timeline and fee.\n\nPlease let me know if you’d like me to draft that for approval.\n\nBest regards,\n${parties.partyB}`,
    },
    {
      id: 'overdue',
      title: '3. Following Up on Overdue Invoices',
      subtitle: 'Firm, executive payment reminder referencing agreed terms & late fees',
      whatsapp: `Hi ${parties.partyA}, quick friendly reminder regarding the open invoice under our ${template.title} (${fullFeeText}). Per our agreed payment schedule, settlement is now past due. Kindly share confirmation once processed so we avoid late-payment charges under Clause 3 and keep everything moving smoothly. Thanks! — ${parties.partyB}`,
      email: `Subject: Payment Reminder: Overdue Invoice – ${template.title}\n\nDear ${parties.partyA},\n\nI hope your week is going well. This is a polite follow-up regarding the outstanding balance under our ${template.title} dated ${parties.effectiveDate}.\n\nAs outlined in Clauses 2 and 3 of our signed agreement, prompt settlement keeps deliverables on schedule and avoids the monthly late-payment interest specified in our terms. Could you please share an updated payment confirmation or remittance advice?\n\nThank you for your prompt attention.\n\nBest regards,\n${parties.partyB}`,
    },
  ];

  const handleCopy = async (id: string, text: string) => {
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
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/60 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scripts-drawer-title"
    >
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      <aside className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 id="scripts-drawer-title" className="font-display text-base font-bold">
              Client Negotiation &amp; Payment Scripts
            </h2>
            <p className="text-xs text-slate-300">
              Pre-filled with {parties.partyA} · {fullFeeText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close client scripts drawer"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Channel Switcher */}
        <div className="px-5 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-600">Select format:</span>
          <div className="inline-flex p-1 bg-white border border-slate-200 rounded-lg gap-1">
            <button
              type="button"
              onClick={() => setChannel('whatsapp')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                channel === 'whatsapp'
                  ? 'bg-[#10B981] text-[#0F172A]'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
            <button
              type="button"
              onClick={() => setChannel('email')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                channel === 'email'
                  ? 'bg-[#0F172A] text-white'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/60">
          {scripts.map((script) => {
            const content = channel === 'whatsapp' ? script.whatsapp : script.email;
            const isCopied = copiedId === script.id;
            return (
              <div
                key={script.id}
                className="rounded-xl border border-slate-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#0F172A]">
                      {script.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{script.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(script.id, content)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Script</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-lg p-3">
                  {content}
                </pre>
              </div>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
