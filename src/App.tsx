import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CurrencyProvider } from './context/CurrencyContext';
import { UnlockProvider } from './context/UnlockContext';
import { SavedDocumentsProvider } from './context/SavedDocumentsContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { BottomNavBar } from './components/BottomNavBar';
import { SavedDocumentsDrawer } from './components/SavedDocumentsDrawer';
import { PWAInstallBanner } from './components/PWAInstallUI';
import { HomePage } from './pages/HomePage';
import { TemplateBuilderPage } from './pages/TemplateBuilderPage';
import { ContractScannerPage } from './pages/ContractScannerPage';

export default function App() {
  return (
    <BrowserRouter>
      <CurrencyProvider>
        <UnlockProvider>
          <SavedDocumentsProvider>
            <div className="min-h-screen flex flex-col bg-white text-[#0F172A]">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/templates/:slug" element={<TemplateBuilderPage />} />
                  <Route path="/scan" element={<ContractScannerPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <BottomNavBar />
              <SavedDocumentsDrawer />
              <PWAInstallBanner />
            </div>
          </SavedDocumentsProvider>
        </UnlockProvider>
      </CurrencyProvider>
    </BrowserRouter>
  );
}
