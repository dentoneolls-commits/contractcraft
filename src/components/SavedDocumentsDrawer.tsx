import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, FileText, FolderOpen, Lock, Trash2, X, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useSavedDocuments, SavedDocumentRecord } from '../context/SavedDocumentsContext';
import { useUnlock } from '../context/UnlockContext';
import { getTemplateBySlug } from '../data/templates';
import { downloadEditableWord, downloadOfficialPdf } from '../utils/exportDocument';

function formatRelativeDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Saved recently';
  }
}

export function SavedDocumentsDrawer() {
  const { savedDocuments, removeDocument, isDrawerOpen, closeDrawer } = useSavedDocuments();
  const { isTemplateUnlocked } = useUnlock();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const handleReopen = (doc: SavedDocumentRecord) => {
    closeDrawer();
    navigate(`/templates/${doc.slug}`, { state: { restoredDocId: doc.id, restoredValues: doc.values } });
  };

  const handleQuickExport = (doc: SavedDocumentRecord, format: 'pdf' | 'doc') => {
    const template = getTemplateBySlug(doc.slug);
    if (!template) return;
    const clauses = template.generateClauses(doc.values);
    if (format === 'pdf') {
      downloadOfficialPdf(template, doc.values, clauses);
    } else {
      downloadEditableWord(template, doc.values, clauses);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/60 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-docs-drawer-title"
    >
      <div
        className="flex-1"
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className="w-full max-w-md bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <FolderOpen className="w-5 h-5 text-[#10B981] shrink-0" />
            <div className="min-w-0">
              <h2 id="saved-docs-drawer-title" className="font-display text-base font-bold truncate">
                My Saved Files &amp; History
              </h2>
              <p className="text-xs text-slate-300 truncate">
                Available offline · {savedDocuments.length}{' '}
                {savedDocuments.length === 1 ? 'document' : 'documents'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close saved files drawer"
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Saved List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70">
          {savedDocuments.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center space-y-3 my-8">
              <FileText className="w-9 h-9 text-slate-400 mx-auto" />
              <h3 className="font-display text-sm font-bold text-[#0F172A]">
                No Saved Documents Yet
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Any contract you customize, save, or unlock is automatically stored here for instant offline reopening and PDF/Word re-export.
              </p>
              <button
                type="button"
                onClick={() => {
                  closeDrawer();
                  navigate('/templates/freelance-service-agreement');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>Draft First Agreement</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            savedDocuments.map((doc) => {
              const unlockedNow = isTemplateUnlocked(doc.slug);
              return (
                <div
                  key={doc.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 hover:border-slate-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-1">
                        {unlockedNow ? (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                            <CheckCircle2 className="w-3 h-3" />
                            Unlocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <Lock className="w-3 h-3" />
                            Saved Draft
                          </span>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatRelativeDate(doc.updatedAt)}</span>
                      </div>

                      <h3 className="font-display text-sm font-bold text-[#0F172A] truncate">
                        {doc.title}
                      </h3>
                      <p className="text-xs text-slate-600 truncate mt-0.5">
                        {doc.partyA} ↔ {doc.partyB}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeDocument(doc.id)}
                      aria-label={`Delete ${doc.title}`}
                      className="w-7 h-7 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleReopen(doc)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <span>Reopen Editor</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>

                    {unlockedNow && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleQuickExport(doc, 'pdf')}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#0F172A] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickExport(doc, 'doc')}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[#0F172A] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>.DOC</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
