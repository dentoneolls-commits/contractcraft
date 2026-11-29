import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Globe, Search, Check } from 'lucide-react';
import { WORLD_CURRENCIES } from '../data/currencies';
import { useCurrency } from '../context/CurrencyContext';

interface CurrencySelectorProps {
  variant?: 'navbar' | 'compact' | 'inline';
  value?: string;
  onChange?: (code: string) => void;
  align?: 'left' | 'right';
}

export function CurrencySelector({
  variant = 'navbar',
  value,
  onChange,
  align = 'right',
}: CurrencySelectorProps) {
  const { selectedCurrency, setSelectedCurrency, isLiveRates } = useCurrency();
  const activeCode = value ?? selectedCurrency;
  const handleSelect = onChange ?? setSelectedCurrency;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const activeInfo = useMemo(
    () => WORLD_CURRENCIES.find((c) => c.code === activeCode) || WORLD_CURRENCIES[0],
    [activeCode]
  );

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    setTimeout(() => searchInputRef.current?.focus(), 40);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_CURRENCIES;
    return WORLD_CURRENCIES.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [query]);

  const featuredList = useMemo(() => filtered.filter((c) => c.featured), [filtered]);
  const otherList = useMemo(() => filtered.filter((c) => !c.featured), [filtered]);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setQuery('');
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
          variant === 'navbar'
            ? 'h-9 px-2.5 text-xs font-medium border-slate-200 bg-white text-[#0F172A] hover:bg-slate-50'
            : variant === 'compact'
            ? 'h-8 px-2.5 text-xs font-medium border-slate-200 bg-slate-50 text-[#0F172A] hover:bg-slate-100'
            : 'h-10 px-3 text-sm font-medium border-slate-300 bg-white text-[#0F172A] hover:border-slate-400 w-full justify-between'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 truncate">
          <span aria-hidden="true" className="text-sm leading-none">
            {activeInfo.flag}
          </span>
          <span className="font-semibold tabular-nums">{activeInfo.code}</span>
          {variant === 'inline' && (
            <span className="text-slate-500 font-normal truncate">· {activeInfo.symbol}</span>
          )}
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
      </button>

      {open && (
        <div
          role="listbox"
          className={`absolute z-50 mt-1.5 w-72 sm:w-80 rounded-xl border border-slate-200 bg-white shadow-xl ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="p-2.5 border-b border-slate-100">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country, currency, or code..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#10B981] focus:bg-white"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Globe className="w-3 h-3 text-slate-400" />
                {WORLD_CURRENCIES.length} global currencies
              </span>
              <span>{isLiveRates ? 'Live FX rates' : 'Standard FX rates'}</span>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto py-1">
            {filtered.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500">
                No matching currency found for &ldquo;{query}&rdquo;
              </div>
            ) : (
              <>
                {featuredList.length > 0 && (
                  <div>
                    <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400">
                      Major & Regional Currencies
                    </div>
                    {featuredList.map((c) => {
                      const isSelected = c.code === activeCode;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            handleSelect(c.code);
                            setOpen(false);
                          }}
                          className={`w-full px-3 py-2 flex items-center justify-between text-left text-xs transition-colors ${
                            isSelected
                              ? 'bg-emerald-50/80 text-[#0F172A] font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="text-base leading-none shrink-0">{c.flag}</span>
                            <span className="font-semibold text-[#0F172A] w-9 shrink-0 tabular-nums">
                              {c.code}
                            </span>
                            <span className="truncate text-slate-600">
                              {c.country} ({c.name})
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0 ml-2">
                            <span className="font-mono text-slate-500">{c.symbol}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#10B981]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {otherList.length > 0 && (
                  <div className={featuredList.length > 0 ? 'border-t border-slate-100 mt-1 pt-1' : ''}>
                    <div className="px-3 py-1.5 text-[11px] font-semibold text-slate-400">
                      All World Currencies
                    </div>
                    {otherList.map((c) => {
                      const isSelected = c.code === activeCode;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            handleSelect(c.code);
                            setOpen(false);
                          }}
                          className={`w-full px-3 py-2 flex items-center justify-between text-left text-xs transition-colors ${
                            isSelected
                              ? 'bg-emerald-50/80 text-[#0F172A] font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span className="text-base leading-none shrink-0">{c.flag}</span>
                            <span className="font-semibold text-[#0F172A] w-9 shrink-0 tabular-nums">
                              {c.code}
                            </span>
                            <span className="truncate text-slate-600">
                              {c.country} ({c.name})
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5 shrink-0 ml-2">
                            <span className="font-mono text-slate-500">{c.symbol}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#10B981]" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
