import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CURRENCY_MAP,
  CurrencyInfo,
  WORLD_CURRENCIES,
  formatCurrencyAmount,
  getCurrencyInfo,
} from '../data/currencies';

interface CurrencyContextValue {
  selectedCurrency: string;
  setSelectedCurrency: (code: string) => void;
  currencyInfo: CurrencyInfo;
  rates: Record<string, number>;
  isLiveRates: boolean;
  lastUpdated: string | null;
  convertFromUsd: (usdAmount: number, targetCode?: string) => number;
  convertBetween: (amount: number, fromCode: string, toCode: string) => number;
  formatFromUsd: (usdAmount: number, targetCode?: string) => string;
  formatAmount: (amount: number, code?: string) => string;
}

const CurrencyContext = createContext<CurrencyContextValue | null>(null);

const STORAGE_CURRENCY_KEY = 'contractcraft_currency_v1';
const STORAGE_RATES_KEY = 'contractcraft_rates_v1';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function getFallbackRates(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const c of WORLD_CURRENCIES) {
    map[c.code] = c.fallbackRate;
  }
  return map;
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [selectedCurrency, setSelectedCurrencyState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CURRENCY_KEY);
      if (saved && CURRENCY_MAP[saved]) return saved;
    } catch {
      // ignore storage errors
    }
    return 'USD';
  });

  const [rates, setRates] = useState<Record<string, number>>(() => getFallbackRates());
  const [isLiveRates, setIsLiveRates] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadRates() {
      // Check cached live rates first
      try {
        const cachedRaw = localStorage.getItem(STORAGE_RATES_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw) as {
            timestamp: number;
            rates: Record<string, number>;
            updatedAt?: string;
          };
          if (cached.rates && Date.now() - cached.timestamp < CACHE_TTL_MS) {
            if (active) {
              setRates((prev) => ({ ...prev, ...cached.rates }));
              setIsLiveRates(true);
              setLastUpdated(cached.updatedAt || null);
            }
            return;
          }
        }
      } catch {
        // ignore cache errors
      }

      // Fetch live exchange rates from free no-API-key er-api.com endpoint
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD');
        if (!response.ok) throw new Error('Rate fetch failed');
        const data = (await response.json()) as {
          result?: string;
          rates?: Record<string, number>;
          time_last_update_utc?: string;
        };
        if (data.rates && typeof data.rates.KES === 'number') {
          if (active) {
            setRates((prev) => ({ ...prev, ...data.rates }));
            setIsLiveRates(true);
            setLastUpdated(data.time_last_update_utc || new Date().toUTCString());
          }
          try {
            localStorage.setItem(
              STORAGE_RATES_KEY,
              JSON.stringify({
                timestamp: Date.now(),
                rates: data.rates,
                updatedAt: data.time_last_update_utc || new Date().toUTCString(),
              })
            );
          } catch {
            // ignore storage errors
          }
        }
      } catch {
        // Offline / fallback rates already initialized
        if (active) {
          setIsLiveRates(false);
        }
      }
    }

    loadRates();
    return () => {
      active = false;
    };
  }, []);

  const setSelectedCurrency = (code: string) => {
    const normalized = code.toUpperCase();
    if (!CURRENCY_MAP[normalized]) return;
    setSelectedCurrencyState(normalized);
    try {
      localStorage.setItem(STORAGE_CURRENCY_KEY, normalized);
    } catch {
      // ignore
    }
  };

  const value = useMemo<CurrencyContextValue>(() => {
    const currencyInfo = getCurrencyInfo(selectedCurrency);

    const convertFromUsd = (usdAmount: number, targetCode = selectedCurrency) => {
      const rate = rates[targetCode] ?? getCurrencyInfo(targetCode).fallbackRate ?? 1;
      return usdAmount * rate;
    };

    const convertBetween = (amount: number, fromCode: string, toCode: string) => {
      if (fromCode === toCode) return amount;
      const fromRate = rates[fromCode] ?? getCurrencyInfo(fromCode).fallbackRate ?? 1;
      const toRate = rates[toCode] ?? getCurrencyInfo(toCode).fallbackRate ?? 1;
      const inUsd = amount / fromRate;
      return inUsd * toRate;
    };

    const formatFromUsd = (usdAmount: number, targetCode = selectedCurrency) => {
      const converted = convertFromUsd(usdAmount, targetCode);
      return formatCurrencyAmount(converted, targetCode);
    };

    const formatAmount = (amount: number, code = selectedCurrency) => {
      return formatCurrencyAmount(amount, code);
    };

    return {
      selectedCurrency,
      setSelectedCurrency,
      currencyInfo,
      rates,
      isLiveRates,
      lastUpdated,
      convertFromUsd,
      convertBetween,
      formatFromUsd,
      formatAmount,
    };
  }, [selectedCurrency, rates, isLiveRates, lastUpdated]);

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return ctx;
}
