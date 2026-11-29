import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface SavedDocumentRecord {
  id: string;
  slug: string;
  title: string;
  partyA: string;
  partyB: string;
  effectiveDate: string;
  jurisdiction: string;
  values: Record<string, string>;
  unlocked: boolean;
  lastExportedFormat?: 'pdf' | 'doc' | 'draft';
  updatedAt: string;
}

interface SavedDocumentsContextValue {
  savedDocuments: SavedDocumentRecord[];
  saveDocument: (doc: Omit<SavedDocumentRecord, 'id' | 'updatedAt'> & { id?: string }) => string;
  removeDocument: (id: string) => void;
  getDocumentById: (id: string) => SavedDocumentRecord | undefined;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const STORAGE_DOCS_KEY = 'contractcraft_saved_docs_v1';
const DOCS_CACHE_NAME = 'contractcraft-docs-v1';

const SavedDocumentsContext = createContext<SavedDocumentsContextValue | null>(null);

async function syncToOfflineCache(docs: SavedDocumentRecord[]) {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(DOCS_CACHE_NAME);
    await cache.put(
      '/offline-docs/saved-docs.json',
      new Response(JSON.stringify(docs), {
        headers: { 'Content-Type': 'application/json' },
      })
    );
  } catch {
    // Ignore cache storage errors in restricted contexts
  }
}

export function SavedDocumentsProvider({ children }: { children: React.ReactNode }) {
  const [savedDocuments, setSavedDocuments] = useState<SavedDocumentRecord[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_DOCS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as SavedDocumentRecord[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Hydrate from offline Cache Storage if localStorage was empty
  useEffect(() => {
    if (savedDocuments.length > 0 || typeof caches === 'undefined') return;
    caches
      .open(DOCS_CACHE_NAME)
      .then((cache) => cache.match('/offline-docs/saved-docs.json'))
      .then((res) => (res ? res.json() : null))
      .then((cachedDocs: SavedDocumentRecord[] | null) => {
        if (Array.isArray(cachedDocs) && cachedDocs.length > 0) {
          setSavedDocuments(cachedDocs);
          try {
            localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(cachedDocs));
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {});
  }, []);

  const persistDocs = useCallback((docs: SavedDocumentRecord[]) => {
    try {
      localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(docs));
    } catch {
      // ignore
    }
    syncToOfflineCache(docs);
  }, []);

  const saveDocument = useCallback(
    (doc: Omit<SavedDocumentRecord, 'id' | 'updatedAt'> & { id?: string }) => {
      const normalizedPartyA = (doc.partyA || 'PartyA').trim();
      const normalizedPartyB = (doc.partyB || 'PartyB').trim();
      const targetId =
        doc.id ||
        `${doc.slug}__${normalizedPartyA.toLowerCase().replace(/[^a-z0-9]+/g, '-')}__${normalizedPartyB
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')}`;

      const record: SavedDocumentRecord = {
        ...doc,
        id: targetId,
        updatedAt: new Date().toISOString(),
      };

      setSavedDocuments((prev) => {
        const existing = prev.find((item) => item.id === targetId);
        const merged: SavedDocumentRecord = existing
          ? {
              ...record,
              unlocked: record.unlocked || existing.unlocked,
              lastExportedFormat: record.lastExportedFormat || existing.lastExportedFormat,
            }
          : record;
        const next = [merged, ...prev.filter((item) => item.id !== targetId)].slice(0, 40);
        persistDocs(next);
        return next;
      });

      return targetId;
    },
    [persistDocs]
  );

  const removeDocument = useCallback(
    (id: string) => {
      setSavedDocuments((prev) => {
        const next = prev.filter((item) => item.id !== id);
        persistDocs(next);
        return next;
      });
    },
    [persistDocs]
  );

  const getDocumentById = useCallback(
    (id: string) => savedDocuments.find((d) => d.id === id),
    [savedDocuments]
  );

  return (
    <SavedDocumentsContext.Provider
      value={{
        savedDocuments,
        saveDocument,
        removeDocument,
        getDocumentById,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
      }}
    >
      {children}
    </SavedDocumentsContext.Provider>
  );
}

export function useSavedDocuments() {
  const ctx = useContext(SavedDocumentsContext);
  if (!ctx) {
    throw new Error('useSavedDocuments must be used within a SavedDocumentsProvider');
  }
  return ctx;
}
