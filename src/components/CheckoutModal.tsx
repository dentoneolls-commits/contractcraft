import React, { useEffect } from 'react';
import { Lock, X } from 'lucide-react';
import { UnlockPlan } from '../context/UnlockContext';
import { PaywallUnlockCard } from './PaywallUnlockCard';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  templateSlug: string;
  templateTitle: string;
  initialPlan: UnlockPlan;
}

export function CheckoutModal({
  isOpen,
  onClose,
  templateSlug,
  templateTitle,
  initialPlan,
}: CheckoutModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/70 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-emerald-300 font-medium mb-0.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Instant Document Unlock</span>
            </div>
            <h2 id="checkout-modal-title" className="font-display text-base sm:text-lg font-bold truncate">
              {templateTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[82vh] overflow-y-auto">
          <PaywallUnlockCard
            templateSlug={templateSlug}
            initialPlan={initialPlan}
            onUnlocked={onClose}
            compact
          />
        </div>
      </div>
    </div>
  );
}
