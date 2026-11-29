import React, { useState } from 'react';
import { Download, PlusSquare, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface InstallInstructionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isIOS: boolean;
  isInstallable: boolean;
  onTriggerNativeInstall: () => void;
}

function InstallInstructionsModal({
  isOpen,
  onClose,
  isIOS,
  isInstallable,
  onTriggerNativeInstall,
}: InstallInstructionsModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-[#0F172A]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-guide-title"
    >
      <div className="w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <img
              src="/pwa-192x192.png"
              alt="ContractCraft App Icon"
              className="w-8 h-8 rounded-lg border border-white/15"
            />
            <div>
              <h3 id="install-guide-title" className="font-display text-sm font-bold">
                Install ContractCraft App
              </h3>
              <p className="text-[11px] text-slate-300">
                Full-screen standalone access · Offline ready
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close install instructions"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isInstallable ? (
            <div className="space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                Install ContractCraft directly to your home screen or desktop for instant loading and offline access to your saved legal documents.
              </p>
              <button
                type="button"
                onClick={async () => {
                  await onTriggerNativeInstall();
                  onClose();
                }}
                className="w-full py-3 px-4 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white font-semibold text-sm transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Install Now</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3.5">
              <p className="text-xs font-medium text-slate-500">
                {isIOS
                  ? 'Install on iPhone or iPad in 2 quick taps:'
                  : 'Add ContractCraft to your home screen or desktop:'}
              </p>

              {/* Step 1 */}
              <div className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 text-[#0F172A]">
                  <Share className="w-4 h-4 text-[#059669]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">
                    1. Tap the Share icon below
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isIOS
                      ? 'Find the Share button (square with upward arrow) in Safari’s bottom toolbar.'
                      : 'Open your browser menu (⋮ or Share icon in the address bar).'}
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50">
                <div className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 text-[#0F172A]">
                  <PlusSquare className="w-4 h-4 text-[#0F172A]" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#0F172A]">
                    2. Tap &lsquo;Add to Home Screen&rsquo;
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {isIOS
                      ? 'Scroll down the share sheet and tap Add to Home Screen, then tap Add.'
                      : 'Select Install App or Add to Home Screen to launch ContractCraft full-screen.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}

export function GetAppHeaderButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable && !isIOS) {
      const result = await install();
      if (result === 'unavailable') {
        setGuideOpen(true);
      }
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Smartphone className="w-3.5 h-3.5 shrink-0" />
        <span>Get App</span>
      </button>

      <InstallInstructionsModal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        isIOS={isIOS}
        isInstallable={isInstallable}
        onTriggerNativeInstall={install}
      />
    </>
  );
}

export function PWAInstallBanner() {
  const { isInstallable, isInstalled, isIOS, isOnline, isBannerDismissed, dismissBanner, install } =
    usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  // Offline banner when disconnected
  const offlineBanner = !isOnline ? (
    <div className="fixed top-16 inset-x-0 z-30 bg-amber-50 border-b border-amber-200 px-4 py-1.5 flex items-center justify-center gap-2 text-xs font-medium text-amber-900 no-print">
      <WifiOff className="w-3.5 h-3.5 text-amber-700 shrink-0" />
      <span>Offline Mode — Saved templates &amp; documents remain available.</span>
    </div>
  ) : null;

  // Hide install banner automatically when running in standalone mode or dismissed
  if (isInstalled || isBannerDismissed) {
    return offlineBanner;
  }

  // Show when browser fires beforeinstallprompt OR on iOS Safari (or mobile/desktop ready for install)
  const shouldShowBanner = isInstallable || isIOS;

  if (!shouldShowBanner) {
    return offlineBanner;
  }

  const handleInstallAction = async () => {
    if (isInstallable && !isIOS) {
      const result = await install();
      if (result === 'unavailable') setGuideOpen(true);
      return;
    }
    setGuideOpen(true);
  };

  return (
    <>
      {offlineBanner}
      <div className="fixed bottom-16 sm:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-40 sm:max-w-md no-print">
        <div className="rounded-2xl bg-[#0F172A] text-white border border-slate-700 shadow-2xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="ContractCraft"
              className="w-9 h-9 rounded-xl border border-white/10 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                Install App (No App Store Needed)
              </div>
              <div className="text-[11px] text-slate-300 truncate">
                One-tap home screen access &amp; offline docs
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleInstallAction}
              className="px-3 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
            >
              Install
            </button>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss install banner"
              className="w-7 h-7 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <InstallInstructionsModal
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        isIOS={isIOS}
        isInstallable={isInstallable}
        onTriggerNativeInstall={install}
      />
    </>
  );
}
