import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FileEdit, FolderOpen, LayoutGrid, ShieldAlert } from 'lucide-react';
import { useSavedDocuments } from '../context/SavedDocumentsContext';

export function BottomNavBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { savedDocuments, openDrawer, isDrawerOpen } = useSavedDocuments();

  const isHome = location.pathname === '/' && !isDrawerOpen;
  const isBuilder = location.pathname.startsWith('/templates/') && !isDrawerOpen;
  const isScanner = location.pathname === '/scan' && !isDrawerOpen;

  return (
    <nav
      aria-label="App quick navigation"
      className="fixed bottom-0 inset-x-0 z-30 md:bottom-4 md:left-1/2 md:right-auto md:-translate-x-1/2 md:w-auto bg-white/95 backdrop-blur-md border-t border-slate-200 md:border md:rounded-2xl md:shadow-lg no-print"
    >
      <div className="h-14 md:h-12 px-1.5 md:px-3 grid grid-cols-4 md:flex items-center gap-1 md:gap-2">
        <button
          type="button"
          onClick={() => navigate('/')}
          className={`flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 py-1 md:px-3.5 md:py-2 rounded-xl text-[10px] sm:text-[11px] md:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isHome
              ? 'text-[#059669] md:bg-emerald-50'
              : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
          }`}
        >
          <LayoutGrid className="w-4 h-4 shrink-0" />
          <span>Templates</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (!location.pathname.startsWith('/templates/')) {
              const lastDoc = savedDocuments[0];
              navigate(
                lastDoc
                  ? `/templates/${lastDoc.slug}`
                  : '/templates/freelance-service-agreement'
              );
            }
          }}
          className={`flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 py-1 md:px-3.5 md:py-2 rounded-xl text-[10px] sm:text-[11px] md:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isBuilder
              ? 'text-[#059669] md:bg-emerald-50'
              : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
          }`}
        >
          <FileEdit className="w-4 h-4 shrink-0" />
          <span>Builder</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('/scan')}
          className={`flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 py-1 md:px-3.5 md:py-2 rounded-xl text-[10px] sm:text-[11px] md:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isScanner
              ? 'text-[#059669] md:bg-emerald-50'
              : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
          }`}
        >
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>Scan Risk</span>
        </button>

        <button
          type="button"
          onClick={openDrawer}
          className={`flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 py-1 md:px-3.5 md:py-2 rounded-xl text-[10px] sm:text-[11px] md:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            isDrawerOpen
              ? 'text-[#059669] md:bg-emerald-50'
              : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50'
          }`}
        >
          <FolderOpen className="w-4 h-4 shrink-0" />
          <span>
            My Saved Files
            {savedDocuments.length > 0 ? ` (${savedDocuments.length})` : ''}
          </span>
        </button>
      </div>
    </nav>
  );
}
