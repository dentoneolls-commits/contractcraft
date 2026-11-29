import React, { useMemo, useState } from 'react';
import { Download, Receipt, X } from 'lucide-react';
import { ContractTemplate } from '../data/templates';
import { formatCurrencyAmount } from '../data/currencies';
import { matchJurisdictionProfile } from '../data/jurisdictions';
import { downloadMatchingInvoicePdf, InvoiceDocumentType } from '../utils/exportDocument';

interface InvoiceGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: ContractTemplate;
  values: Record<string, string>;
}

export function InvoiceGeneratorModal({
  isOpen,
  onClose,
  template,
  values,
}: InvoiceGeneratorModalProps) {
  const parties = template.getPartiesSummary(values);
  const jurisdictionProfile = matchJurisdictionProfile(parties.jurisdiction);
  const currencyCode = values.contractCurrency || jurisdictionProfile?.defaultCurrency || 'USD';
  const rawFee = parseFloat(values.totalFee || '1500') || 1500;

  const [docType, setDocType] = useState<InvoiceDocumentType>('deposit_50');
  const [invoiceNumber, setInvoiceNumber] = useState(
    `INV-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`
  );
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );
  const [includeTax, setIncludeTax] = useState(false);
  const [taxPercent, setTaxPercent] = useState<string>(
    String(jurisdictionProfile?.defaultTaxRate ?? 16)
  );
  const [paymentInstructions, setPaymentInstructions] = useState(
    'Payable via Bank Wire, M-Pesa Business, or Card within 7 days of issue.'
  );

  const scopeSummary =
    values.scopeOfWork ||
    values.services ||
    values.techScope ||
    values.deliverables ||
    values.advisoryScope ||
    values.eventDetails ||
    values.propertyAddress ||
    values.assetDetails ||
    template.title;

  const subtotal = useMemo(() => {
    return docType === 'deposit_50' ? rawFee * 0.5 : rawFee;
  }, [rawFee, docType]);

  const parsedTaxRate = includeTax ? Math.max(0, parseFloat(taxPercent || '0') || 0) : 0;
  const taxAmount = subtotal * (parsedTaxRate / 100);
  const grandTotal = subtotal + taxAmount;

  if (!isOpen) return null;

  const handleDownload = () => {
    downloadMatchingInvoicePdf({
      docType,
      invoiceNumber,
      issueDate,
      dueDate,
      billTo: parties.partyA,
      billFrom: parties.partyB,
      contractTitle: template.title,
      scopeDescription: scopeSummary,
      currencyCode,
      fullContractFee: rawFee,
      subtotal,
      taxLabel: jurisdictionProfile?.taxLabel || 'Tax / VAT',
      taxRatePercent: parsedTaxRate,
      taxAmount,
      grandTotal,
      paymentInstructions,
      jurisdiction: parties.jurisdiction,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/70 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invoice-modal-title"
    >
      <div className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Receipt className="w-4 h-4 text-[#10B981]" />
            <div>
              <h2 id="invoice-modal-title" className="font-display text-base font-bold">
                Matching Invoice &amp; Receipt Generator
              </h2>
              <p className="text-[11px] text-slate-300">
                Auto-populated from {template.shortTitle} · {currencyCode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close invoice generator"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          {/* Document Type */}
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
              Invoice / Receipt Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { id: 'deposit_50' as const, label: '50% Upfront Deposit' },
                { id: 'full_100' as const, label: '100% Full Payment' },
                { id: 'receipt' as const, label: 'Official Receipt (Paid)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDocType(opt.id)}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    docType === opt.id
                      ? 'border-[#10B981] bg-emerald-50/70 text-[#0F172A] ring-1 ring-[#10B981]'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Carried Over Parties Summary */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">From ({template.partyBLabel}):</span>
              <span className="font-semibold text-[#0F172A]">{parties.partyB}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Bill To ({template.partyALabel}):</span>
              <span className="font-semibold text-[#0F172A]">{parties.partyA}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">Contract Reference Fee:</span>
              <span className="font-semibold font-mono text-[#0F172A] tabular-nums">
                {formatCurrencyAmount(rawFee, currencyCode)} ({currencyCode})
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Invoice / Receipt #
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs font-mono text-[#0F172A] focus:outline-none focus:border-[#10B981]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Issue Date
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs text-[#0F172A] focus:outline-none focus:border-[#10B981]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs text-[#0F172A] focus:outline-none focus:border-[#10B981]"
              />
            </div>
          </div>

          {/* Optional Tax / VAT Toggle */}
          <div className="rounded-xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] cursor-pointer">
              <input
                type="checkbox"
                checked={includeTax}
                onChange={(e) => setIncludeTax(e.target.checked)}
                className="w-4 h-4 accent-[#10B981] rounded"
              />
              <span>Add Tax / VAT ({jurisdictionProfile?.taxLabel || 'VAT'})</span>
            </label>

            {includeTax && (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="50"
                  step="0.5"
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(e.target.value)}
                  className="w-20 h-9 px-2.5 rounded-lg border border-slate-300 text-xs font-mono tabular-nums text-[#0F172A] focus:outline-none focus:border-[#10B981]"
                />
                <span className="text-xs text-slate-500">%</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Payment Instructions / Bank / M-Pesa Details
            </label>
            <textarea
              rows={2}
              value={paymentInstructions}
              onChange={(e) => setPaymentInstructions(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs text-[#0F172A] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          {/* Calculated Totals Preview */}
          <div className="rounded-xl bg-[#0F172A] text-white p-4 space-y-2 text-xs">
            <div className="flex justify-between text-slate-300">
              <span>
                Subtotal ({docType === 'deposit_50' ? '50% Upfront Deposit' : '100% Contract Fee'})
              </span>
              <span className="font-mono tabular-nums">
                {formatCurrencyAmount(subtotal, currencyCode)}
              </span>
            </div>
            {includeTax && (
              <div className="flex justify-between text-slate-300">
                <span>Tax / VAT ({parsedTaxRate}%)</span>
                <span className="font-mono tabular-nums">
                  {formatCurrencyAmount(taxAmount, currencyCode)}
                </span>
              </div>
            )}
            <div className="pt-2 border-t border-slate-700 flex justify-between items-baseline">
              <span className="font-semibold text-white">
                {docType === 'receipt' ? 'Total Amount Paid' : 'Total Amount Due'}
              </span>
              <span className="text-lg font-bold text-[#10B981] font-mono tabular-nums">
                {formatCurrencyAmount(grandTotal, currencyCode)} ({currencyCode})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white font-semibold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>
              Download Branded PDF {docType === 'receipt' ? 'Receipt' : 'Invoice'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
