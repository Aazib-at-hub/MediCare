import { useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import { PharmacyProvider } from './context/PharmacyContext';
import { ToastProvider } from './context/ToastContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminGuard } from './components/admin/AdminGuard';
import { HomePage } from './pages/HomePage';
import { InventoryPage } from './pages/InventoryPage';
import { PackagesPage } from './pages/PackagesPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminMedicinesPage } from './pages/admin/AdminMedicinesPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';
import { AdminUpdatesPage } from './pages/admin/AdminUpdatesPage';
import { AdminQrCodePage } from './pages/admin/AdminQrCodePage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mint-soft text-emerald-brand">
          <SearchX className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-brand-hover"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link
            to="/inventory"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            View Medicine Inventory
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <PharmacyProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public Routes */}
            <Route
              path="/"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
            <Route
              path="/inventory"
              element={
                <PublicLayout>
                  <InventoryPage />
                </PublicLayout>
              }
            />
            <Route
              path="/packages"
              element={
                <PublicLayout>
                  <PackagesPage />
                </PublicLayout>
              }
            />

            {/* Admin Auth */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Routes */}
            <Route
              path="/admin"
              element={
                <AdminGuard>
                  <AdminDashboardPage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/medicines"
              element={
                <AdminGuard>
                  <AdminMedicinesPage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/profile"
              element={
                <AdminGuard>
                  <AdminProfilePage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/updates"
              element={
                <AdminGuard>
                  <AdminUpdatesPage />
                </AdminGuard>
              }
            />
            <Route
              path="/admin/qr-code"
              element={
                <AdminGuard>
                  <AdminQrCodePage />
                </AdminGuard>
              }
            />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </PharmacyProvider>
    </ToastProvider>
  );
}
