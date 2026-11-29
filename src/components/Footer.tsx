import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { CONTRACT_TEMPLATES } from '../data/templates';
import { useUnlock } from '../context/UnlockContext';

export function Footer() {
  const { isAdminMode, isProPass, unlockAdminWithPin, lockAllForTesting } = useUnlock();

  const [adminOpen, setAdminOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinInput.trim()) {
      setPinError('Enter the admin test PIN.');
      return;
    }
    setSubmitting(true);
    setPinError('');
    const result = await unlockAdminWithPin(pinInput);
    setSubmitting(false);

    if (!result.ok) {
      setPinError(result.error || 'Incorrect Admin PIN.');
      return;
    }

    setPinInput('');
    setAdminOpen(false);
  };

  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800 pb-20 md:pb-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-slate-800">
          <div className="md:col-span-4 space-y-3">
            <Link to="/" className="font-display text-xl font-bold tracking-tight text-white">
              ContractCraft
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Instant legal and business document drafting for freelancers, landlords, agencies, and growing teams across every jurisdiction.
            </p>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-white tracking-wide mb-4">
              Popular Agreement Templates
            </h3>
            <ul className="space-y-2.5 text-sm">
              {CONTRACT_TEMPLATES.slice(0, 6).map((t) => (
                <li key={t.slug}>
                  <Link
                    to={`/templates/${t.slug}`}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-white tracking-wide mb-4">
              Commercial, Asset &amp; Event Templates
            </h3>
            <ul className="space-y-2.5 text-sm">
              {CONTRACT_TEMPLATES.slice(6, 12).map((t) => (
                <li key={t.slug}>
                  <Link
                    to={`/templates/${t.slug}`}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    {t.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 space-y-4">
          <p className="text-xs text-slate-400 leading-relaxed">
            Disclaimer: Documents generated on this platform are standard templates for informational purposes only and do not constitute formal legal advice.
          </p>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span>© {new Date().getFullYear()} ContractCraft. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <span>Instant PDF &amp; Editable Word Export · Multi-Currency Ready</span>
              <button
                type="button"
                onClick={() => {
                  setPinError('');
                  setAdminOpen(true);
                }}
                className="text-slate-600 hover:text-slate-300 transition-colors cursor-pointer"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden Admin PIN Verification Modal */}
      {adminOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-pin-title"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden text-[#0F172A]">
            <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#10B981]" />
                <h2 id="admin-pin-title" className="font-display text-sm font-bold">
                  Admin Access
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                aria-label="Close admin dialog"
                className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              {isAdminMode || isProPass ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-[#065F46]">
                    <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" />
                    <span>Test unlock mode is currently active across all templates &amp; AI Scanner.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      lockAllForTesting();
                      setAdminOpen(false);
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Re-Lock Paywall (Default Visitor View)</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAdminSubmit} className="space-y-3">
                  <div>
                    <label
                      htmlFor="admin-secret-pin"
                      className="block text-xs font-semibold text-[#0F172A] mb-1.5"
                    >
                      Enter Secret Admin PIN
                    </label>
                    <input
                      id="admin-secret-pin"
                      type="password"
                      inputMode="numeric"
                      autoFocus
                      value={pinInput}
                      onChange={(e) => {
                        setPinInput(e.target.value);
                        if (pinError) setPinError('');
                      }}
                      placeholder="••••"
                      className="w-full h-10 px-3.5 rounded-lg border border-slate-300 text-sm font-mono tracking-widest text-[#0F172A] focus:outline-none focus:border-[#10B981]"
                    />
                    {pinError && (
                      <p className="mt-1.5 text-xs text-red-600 font-medium">{pinError}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] disabled:opacity-60 text-[#0F172A] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    {submitting ? 'Verifying...' : 'Unlock All for Testing'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
