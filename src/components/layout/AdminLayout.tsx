import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Pill,
  Building2,
  History,
  QrCode,
  ExternalLink,
  LogOut,
  RotateCcw,
  Menu,
  X,
  Tag,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import { BrandLogo } from '../ui/BrandLogo';
import { ConfirmDialog } from '../ui/ConfirmDialog';

interface AdminLayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/medicines', label: 'Medicines', icon: Pill, end: false },
  { to: '/admin/profile', label: 'Pharmacy Profile', icon: Building2, end: false },
  { to: '/admin/updates', label: 'Updates & WhatsApp', icon: History, end: false },
  { to: '/admin/qr-code', label: 'QR Code & Poster', icon: QrCode, end: false },
];

const pageTitles: Record<string, string> = {
  '/admin': 'Dashboard Overview',
  '/admin/medicines': 'Medicine Management',
  '/admin/profile': 'Pharmacy Profile Management',
  '/admin/updates': 'Inventory Updates & WhatsApp Workflow',
  '/admin/qr-code': 'QR Code & Printable Poster',
};

export function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const { pharmacy, authUser, logout, resetDemoData, dataMode } = usePharmacy();
  const { showToast } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  const currentTitle = pageTitles[location.pathname] ?? 'Admin Dashboard';

  const handleLogout = async () => {
    await logout();
    showToast({
      type: 'info',
      title: 'Signed out',
      description: 'You have been signed out of the admin dashboard.',
    });
    navigate('/admin/login');
  };

  const handleReset = async () => {
    await resetDemoData();
    showToast({
      type: 'success',
      title: 'Demo data restored',
      description: 'All medicines, profile details, and logs were reset to default seed data.',
    });
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo
            name={pharmacy?.name ?? 'MediCare Pharmacy'}
            tagline="Admin Console"
            compact
            dark
          />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        <p className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
          Management
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-brand text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`
              }
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="my-4 border-t border-slate-800" />
        <p className="px-3 pb-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
          Public Views
        </p>
        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/80 hover:text-white"
        >
          <ExternalLink className="h-4 w-4 shrink-0" />
          <span>View Public Website</span>
        </Link>
        <Link
          to="/inventory"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/80 hover:text-white"
        >
          <Pill className="h-4 w-4 shrink-0" />
          <span>Public Inventory</span>
        </Link>
        <Link
          to="/packages"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/80 hover:text-white"
        >
          <Tag className="h-4 w-4 shrink-0" />
          <span>Sales Packages</span>
        </Link>
      </nav>

      <div className="border-t border-slate-800 p-3 space-y-1.5">
        {dataMode === 'demo' && (
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-amber-300"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Demo Data
          </button>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-rose-500/15 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in fixed inset-0 bg-slate-900/50 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 lg:hidden"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold text-slate-900 sm:text-lg">
                {currentTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span
              className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset sm:inline-flex ${
                dataMode === 'supabase'
                  ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
                  : 'bg-amber-50 text-amber-800 ring-amber-200'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dataMode === 'supabase' ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
              />
              {dataMode === 'supabase' ? 'Supabase Live' : 'Demo Mode'}
            </span>
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-brand text-xs font-bold text-white">
                {(authUser?.name ?? 'A').charAt(0).toUpperCase()}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-slate-900">
                  {authUser?.name ?? 'Admin'}
                </p>
                <p className="text-[10px] text-slate-500">{authUser?.role ?? 'Owner'}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleReset}
        title="Reset Demo Data?"
        message="This will restore all 36 sample medicines, pharmacy credentials, update history, and WhatsApp requests back to the original demonstration state."
        confirmLabel="Reset to Default"
        tone="warning"
      />
    </div>
  );
}
