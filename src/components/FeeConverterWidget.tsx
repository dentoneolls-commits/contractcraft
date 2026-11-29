import React, { useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';
import { CurrencySelector } from './CurrencySelector';

interface FeeConverterWidgetProps {
  currentAmount: string;
  currentCurrency: string;
  onApplyConverted: (newAmount: string, newCurrency: string) => void;
}

export function FeeConverterWidget({
  currentAmount,
  currentCurrency,
  onApplyConverted,
}: FeeConverterWidgetProps) {
  const { convertBetween, formatAmount, selectedCurrency } = useCurrency();
  const [fromCurrency, setFromCurrency] = useState<string>(currentCurrency || 'USD');
  const [toCurrency, setToCurrency] = useState<string>(
    selectedCurrency !== currentCurrency ? selectedCurrency : 'KES'
  );
  const [inputValue, setInputValue] = useState<string>(currentAmount || '1000');

  const numericAmount = parseFloat(inputValue || '0');
  const convertedValue = isNaN(numericAmount)
    ? 0
    : convertBetween(numericAmount, fromCurrency, toCurrency);

  const roundedResult =
    convertedValue >= 100
      ? Math.round(convertedValue).toString()
      : convertedValue.toFixed(2);

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="w-4 h-4 text-[#0F172A]" />
          <h4 className="text-xs font-semibold text-[#0F172A]">
            Contract Fee Currency Converter
          </h4>
        </div>
        <span className="text-[11px] text-slate-500">Live FX rate</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
        <div className="sm:col-span-4">
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            Amount
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="w-full h-10 px-3 text-sm rounded-lg border border-slate-300 bg-white text-[#0F172A] tabular-nums focus:outline-none focus:border-[#10B981]"
          />
        </div>

        <div className="sm:col-span-4">
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            From
          </label>
          <CurrencySelector
            variant="inline"
            value={fromCurrency}
            onChange={setFromCurrency}
            align="left"
          />
        </div>

        <div className="sm:col-span-4">
          <label className="block text-[11px] font-medium text-slate-600 mb-1">
            To
          </label>
          <CurrencySelector
            variant="inline"
            value={toCurrency}
            onChange={setToCurrency}
            align="right"
          />
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs text-slate-600">
          Converted:{' '}
          <span className="font-semibold text-[#0F172A] font-mono tabular-nums">
            {formatAmount(convertedValue, toCurrency)} ({toCurrency})
          </span>
        </div>
        <button
          type="button"
          onClick={() => onApplyConverted(roundedResult, toCurrency)}
          className="px-3 py-1.5 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Apply to Contract
        </button>
      </div>
    </div>
  );
}
