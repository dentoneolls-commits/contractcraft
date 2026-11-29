import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { CurrencySelector } from './CurrencySelector';
import { GetAppHeaderButton } from './PWAInstallUI';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (sectionId: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-8">
        {/* Zone 1: Clean single-element wordmark */}
        <Link
          to="/"
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
        >
          ContractCraft
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => handleSectionLink('templates')}
            className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('how-it-works')}
            className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('pricing')}
            className="hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0 cursor-pointer hover:underline underline-offset-4"
          >
            Pricing
          </button>
          <Link
            to="/scan"
            className={`transition-colors whitespace-nowrap shrink-0 hover:underline underline-offset-4 font-semibold ${
              location.pathname === '/scan'
                ? 'text-[#059669] underline'
                : 'text-[#0F172A] hover:text-[#059669]'
            }`}
          >
            Scan a Contract You Received
          </Link>
        </nav>

        {/* Zone 3: Global Country & Currency Selector + Get App + Mobile toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <CurrencySelector variant="navbar" align="right" />
          <GetAppHeaderButton />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 text-[#0F172A] hover:bg-slate-50 transition-colors"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <button
            type="button"
            onClick={() => handleSectionLink('templates')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('how-it-works')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleSectionLink('pricing')}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50"
          >
            Pricing
          </button>
          <Link
            to="/scan"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#059669] bg-emerald-50/70"
          >
            Scan a Contract You Received
          </Link>
        </div>
      )}
    </header>
  );
}
