import React, { createContext, useContext, useEffect, useState } from 'react';

export type UnlockPlan = 'single' | 'pro';
export type PaymentMethodType = 'mpesa' | 'card' | 'admin';

interface UnlockState {
  unlockedSlugs: string[];
  isProPass: boolean;
  isAdminMode: boolean;
  lastReceiptCode?: string;
  lastPaymentMethod?: PaymentMethodType;
}

interface UnlockContextValue {
  isProPass: boolean;
  isAdminMode: boolean;
  unlockedSlugs: string[];
  isTemplateUnlocked: (slug: string) => boolean;
  unlockTemplate: (
    slug: string,
    plan: UnlockPlan,
    method: 'mpesa' | 'card',
    receiptCode?: string
  ) => void;
  unlockAdminWithPin: (pin: string) => Promise<{ ok: boolean; error?: string }>;
  lockAllForTesting: () => void;
  lastReceiptCode?: string;
  lastPaymentMethod?: PaymentMethodType;
}

const STORAGE_UNLOCK_KEY = 'contractcraft_unlocks_v2';
const LEGACY_STORAGE_KEY = 'contractcraft_unlocks_v1';

const DEFAULT_LOCKED_STATE: UnlockState = {
  unlockedSlugs: [],
  isProPass: false,
  isAdminMode: false,
};

const UnlockContext = createContext<UnlockContextValue | null>(null);

export function UnlockProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<UnlockState>(() => {
    try {
      // Remove any legacy demo-mode unlock key so visitors always start strictly locked
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      const raw = localStorage.getItem(STORAGE_UNLOCK_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<UnlockState>;
        // Only restore verified mpesa, card, or admin sessions
        if (
          parsed.lastPaymentMethod === 'mpesa' ||
          parsed.lastPaymentMethod === 'card' ||
          parsed.lastPaymentMethod === 'admin'
        ) {
          return {
            unlockedSlugs: Array.isArray(parsed.unlockedSlugs) ? parsed.unlockedSlugs : [],
            isProPass: Boolean(parsed.isProPass),
            isAdminMode: Boolean(parsed.isAdminMode),
            lastReceiptCode: parsed.lastReceiptCode,
            lastPaymentMethod: parsed.lastPaymentMethod,
          };
        }
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_LOCKED_STATE;
  });

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const persistState = (next: UnlockState) => {
    try {
      localStorage.setItem(STORAGE_UNLOCK_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const isTemplateUnlocked = (slug: string): boolean => {
    if (!slug) return false;
    return Boolean(state.isProPass || state.isAdminMode || state.unlockedSlugs.includes(slug));
  };

  const unlockTemplate = (
    slug: string,
    plan: UnlockPlan,
    method: 'mpesa' | 'card',
    receiptCode?: string
  ) => {
    setState((prev) => {
      const next: UnlockState = {
        isProPass: plan === 'pro' ? true : prev.isProPass,
        isAdminMode: prev.isAdminMode,
        unlockedSlugs: prev.unlockedSlugs.includes(slug)
          ? prev.unlockedSlugs
          : [...prev.unlockedSlugs, slug],
        lastReceiptCode: receiptCode || prev.lastReceiptCode,
        lastPaymentMethod: method,
      };
      persistState(next);
      return next;
    });
  };

  const unlockAdminWithPin = async (
    pin: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin-unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pin.trim() }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        return { ok: false, error: data.error || 'Invalid Admin PIN.' };
      }
      const next: UnlockState = {
        unlockedSlugs: [],
        isProPass: true,
        isAdminMode: true,
        lastReceiptCode: 'ADMIN-TEST',
        lastPaymentMethod: 'admin',
      };
      setState(next);
      persistState(next);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to verify Admin PIN right now.' };
    }
  };

  const lockAllForTesting = () => {
    setState(DEFAULT_LOCKED_STATE);
    try {
      localStorage.removeItem(STORAGE_UNLOCK_KEY);
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <UnlockContext.Provider
      value={{
        isProPass: state.isProPass,
        isAdminMode: state.isAdminMode,
        unlockedSlugs: state.unlockedSlugs,
        isTemplateUnlocked,
        unlockTemplate,
        unlockAdminWithPin,
        lockAllForTesting,
        lastReceiptCode: state.lastReceiptCode,
        lastPaymentMethod: state.lastPaymentMethod,
      }}
    >
      {children}
    </UnlockContext.Provider>
  );
}

export function useUnlock() {
  const ctx = useContext(UnlockContext);
  if (!ctx) {
    throw new Error('useUnlock must be used within an UnlockProvider');
  }
  return ctx;
}
