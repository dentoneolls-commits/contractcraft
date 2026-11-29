import React, { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { UnlockPlan, useUnlock } from '../context/UnlockContext';
import { CurrencySelector } from './CurrencySelector';

export const POCHI_RAW = '0707312715';

interface PaywallUnlockCardProps {
  templateSlug: string;
  heading?: string;
  subtitle?: string;
  initialPlan?: UnlockPlan;
  onUnlocked?: () => void;
  compact?: boolean;
}

export function PaywallUnlockCard({
  templateSlug,
  heading = 'Unlock Full Response',
  subtitle = 'Complete M-Pesa Pochi la Biashara verification or international card checkout to remove the blur and enable all exports.',
  initialPlan = 'single',
  onUnlocked,
  compact = false,
}: PaywallUnlockCardProps) {
  const { selectedCurrency, convertFromUsd, formatFromUsd, formatAmount } = useCurrency();
  const { unlockTemplate } = useUnlock();

  const [selectedPlan, setSelectedPlan] = useState<UnlockPlan>(initialPlan);
  const [paymentTab, setPaymentTab] = useState<'mpesa' | 'card'>('mpesa');
  const [cardProvider, setCardProvider] = useState<'paystack' | 'stripe'>('paystack');

  // Pochi la Biashara privacy & verification state
  const [isNumberRevealed, setIsNumberRevealed] = useState(false);
  const [copiedPochi, setCopiedPochi] = useState(false);
  const [mpesaCode, setMpesaCode] = useState('');
  const [mpesaError, setMpesaError] = useState('');

  // Card form state
  const [cardEmail, setCardEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [cardError, setCardError] = useState('');

  useEffect(() => {
    setSelectedPlan(initialPlan);
  }, [initialPlan]);

  const usdPrice = selectedPlan === 'single' ? 19 : 39;
  const localFormatted = formatFromUsd(usdPrice);
  const kesExactAmount = Math.round(convertFromUsd(usdPrice, 'KES'));
  const kesFormatted = formatAmount(kesExactAmount, 'KES');

  const handleCopyPochi = async () => {
    try {
      await navigator.clipboard.writeText(POCHI_RAW);
      setCopiedPochi(true);
      setTimeout(() => setCopiedPochi(false), 2500);
    } catch {
      const el = document.createElement('textarea');
      el.value = POCHI_RAW;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedPochi(true);
      setTimeout(() => setCopiedPochi(false), 2500);
    }
  };

  const handleVerifyMpesa = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = mpesaCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{10}$/.test(cleaned)) {
      setMpesaError(
        'Please enter a valid 10-character alphanumeric M-Pesa transaction code (e.g. SBL8X92K1M).'
      );
      return;
    }
    setMpesaError('');
    unlockTemplate(templateSlug, selectedPlan, 'mpesa', cleaned);
    onUnlocked?.();
  };

  const handleCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNum = cardNumber.replace(/\s+/g, '');
    if (!cardEmail.includes('@')) {
      setCardError('Please enter a valid receipt email address.');
      return;
    }
    if (cleanNum.length < 12) {
      setCardError('Please enter a valid card number.');
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
      setCardError('Enter expiry in MM/YY format.');
      return;
    }
    if (cardCvc.trim().length < 3) {
      setCardError('Enter a valid 3 or 4 digit CVC.');
      return;
    }
    setCardError('');
    unlockTemplate(templateSlug, selectedPlan, 'card');
    onUnlocked?.();
  };

  return (
    <div
      className={`w-full rounded-2xl bg-white border border-slate-200 shadow-2xl font-sans ${
        compact ? 'p-5 space-y-4' : 'p-6 sm:p-7 space-y-5'
      }`}
    >
      {/* Top Status & Live Currency Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
          <Lock className="w-3.5 h-3.5 shrink-0" />
          <span>85% Locked · Payment Required</span>
        </span>
        <CurrencySelector variant="compact" align="right" />
      </div>

      {/* Heading */}
      <div>
        <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0F172A]">
          {heading}
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-slate-600 leading-relaxed">
          {subtitle}
        </p>
      </div>

      {/* Plan Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setSelectedPlan('single')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            selectedPlan === 'single'
              ? 'border-[#10B981] bg-emerald-50/60 ring-1 ring-[#10B981]'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F172A]">Single Document</span>
            <span className="text-sm font-bold text-[#0F172A] tabular-nums">
              {formatFromUsd(19)}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            One-time · Full view, PDF &amp; Word .doc
          </p>
        </button>

        <button
          type="button"
          onClick={() => setSelectedPlan('pro')}
          className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
            selectedPlan === 'pro'
              ? 'border-[#10B981] bg-emerald-50/60 ring-1 ring-[#10B981]'
              : 'border-slate-200 hover:border-slate-300 bg-white'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#0F172A]">Unlimited Pro Pass</span>
            <span className="text-sm font-bold text-[#0F172A] tabular-nums">
              {formatFromUsd(39)}/mo
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            All 12 templates · AI Scanner · Invoices
          </p>
        </button>
      </div>

      {/* Payment Method Tabs */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => setPaymentTab('mpesa')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            paymentTab === 'mpesa'
              ? 'bg-white text-[#0F172A] shadow-sm'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-[#059669] shrink-0" />
          <span>M-Pesa Pochi la Biashara</span>
        </button>
        <button
          type="button"
          onClick={() => setPaymentTab('card')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            paymentTab === 'card'
              ? 'bg-white text-[#0F172A] shadow-sm'
              : 'text-slate-600 hover:text-[#0F172A]'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5 text-[#0F172A] shrink-0" />
          <span>Card / International</span>
        </button>
      </div>

      {paymentTab === 'mpesa' ? (
        <form onSubmit={handleVerifyMpesa} className="space-y-3.5">
          {/* Exact KES Amount Banner */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-[11px] font-medium text-slate-500">
                Exact M-Pesa Amount to Send
              </div>
              <div className="text-xl font-bold text-[#0F172A] font-mono tabular-nums">
                {kesFormatted}
              </div>
            </div>
            {selectedCurrency !== 'KES' && (
              <div className="text-right text-[11px] text-slate-500">
                <div>Selected display price</div>
                <div className="font-semibold text-[#0F172A] tabular-nums">
                  {localFormatted} (${usdPrice} USD)
                </div>
              </div>
            )}
          </div>

          {/* Masked / Blurred Pochi la Biashara Card */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0F172A]">
                Pochi la Biashara Phone Number
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 text-[#059669]" />
                Privacy Protected
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 py-2 px-3 rounded-lg bg-slate-50 border border-slate-200">
              <div className="font-mono text-base sm:text-lg font-bold tracking-wider text-[#0F172A] tabular-nums select-none">
                {isNumberRevealed ? (
                  <span>0707 312 715</span>
                ) : (
                  <span>
                    070
                    <span className="blur-[5px] inline-block px-0.5 transition-all">
                      X XXX
                    </span>{' '}
                    715
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsNumberRevealed((prev) => !prev)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isNumberRevealed ? (
                    <>
                      <EyeOff className="w-3 h-3 text-slate-500" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3 h-3 text-slate-500" />
                      <span>Reveal</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCopyPochi}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedPochi ? (
                    <>
                      <Check className="w-3 h-3 text-[#10B981]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy Pochi Number</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              M-Pesa → Lipa na M-Pesa → Pochi la Biashara → Enter Number → Send{' '}
              <span className="font-semibold text-[#0F172A] tabular-nums">{kesFormatted}</span>
            </p>
          </div>

          {/* 10-char M-Pesa Transaction Code Verification Box */}
          <div>
            <label
              htmlFor={`mpesa-code-${templateSlug}`}
              className="block text-xs font-semibold text-[#0F172A] mb-1"
            >
              M-Pesa Transaction Code (10 characters)
            </label>
            <input
              id={`mpesa-code-${templateSlug}`}
              type="text"
              maxLength={10}
              value={mpesaCode}
              onChange={(e) => {
                setMpesaCode(e.target.value.toUpperCase());
                if (mpesaError) setMpesaError('');
              }}
              placeholder="e.g. SBL8X92K1M"
              className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm font-mono uppercase tracking-wider text-[#0F172A] placeholder:text-slate-400 placeholder:normal-case placeholder:tracking-normal focus:outline-none focus:border-[#10B981] focus:ring-2 focus:ring-[#10B981]/20"
            />
            {mpesaError && (
              <p className="mt-1 text-xs text-red-600 font-medium">{mpesaError}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Verify M-Pesa Code &amp; Unlock Full Response
          </button>
        </form>
      ) : (
        <form onSubmit={handleCardSubmit} className="space-y-3.5">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div>
              <div className="text-[11px] text-slate-500">Total Due Now</div>
              <div className="text-lg font-bold text-[#0F172A] tabular-nums">
                {localFormatted}
                {selectedPlan === 'pro' ? '/mo' : ''}
              </div>
            </div>
            <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
              <button
                type="button"
                onClick={() => setCardProvider('paystack')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  cardProvider === 'paystack'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Paystack
              </button>
              <button
                type="button"
                onClick={() => setCardProvider('stripe')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  cardProvider === 'stripe'
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                Stripe
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Receipt Email Address
            </label>
            <input
              type="email"
              value={cardEmail}
              onChange={(e) => setCardEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm text-[#0F172A] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">
              Card Number ({cardProvider === 'paystack' ? 'Paystack' : 'Stripe'} Checkout)
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={19}
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              placeholder="4242 4242 4242 4242"
              className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono text-[#0F172A] focus:outline-none focus:border-[#10B981]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                Expiry (MM/YY)
              </label>
              <input
                type="text"
                maxLength={5}
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                placeholder="08/28"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono text-[#0F172A] focus:outline-none focus:border-[#10B981]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">
                CVC
              </label>
              <input
                type="text"
                maxLength={4}
                value={cardCvc}
                onChange={(e) => setCardCvc(e.target.value)}
                placeholder="123"
                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm font-mono text-[#0F172A] focus:outline-none focus:border-[#10B981]"
              />
            </div>
          </div>

          {cardError && <p className="text-xs text-red-600 font-medium">{cardError}</p>}

          <button
            type="submit"
            className="w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            Pay {localFormatted} &amp; Unlock Full Response
          </button>
        </form>
      )}
    </div>
  );
}
