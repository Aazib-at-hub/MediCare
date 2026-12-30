import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Phone,
  ShieldCheck,
  LayoutDashboard,
  Clock,
  MapPin,
  FileText,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatDateTime, sanitizePhoneForLink } from '../../lib/format';
import { BrandLogo } from '../ui/BrandLogo';
import { ScrollProgressBar } from '../motion/ScrollProgressBar';

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { pharmacy, pharmacist, lastInventoryUpdateAt, dataMode } = usePharmacy();
  const location = useLocation();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/inventory', label: 'Medicine Inventory' },
    { to: '/packages', label: 'Packages & Pricing' },
  ];

  const isHome = location.pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {/* Slim Demo Transparency Banner */}
      <div className="no-print border-b border-emerald-900/10 bg-emerald-brand-dark text-emerald-50">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] sm:px-6 sm:text-xs lg:px-8">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            <span>
              <strong className="font-semibold text-white">
                {dataMode === 'supabase' ? 'Connected Mode' : 'Sales Demo Mode'}
              </strong>{' '}
              — Fictional pharmacy &amp; sample data for MediCare Pharmacy, Lucknow.
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/packages"
              className="font-medium text-emerald-200 underline-offset-2 transition-colors hover:text-white hover:underline"
            >
              View Plans (₹5k / ₹10k)
            </Link>
            <span className="text-emerald-700">|</span>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 font-medium text-emerald-200 transition-colors hover:text-white"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Admin Demo
            </Link>
          </div>
        </div>
      </div>

      {/* Primary Header */}
      <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="shrink-0 transition-opacity hover:opacity-90"
            onClick={() => setMobileMenuOpen(false)}
          >
            <BrandLogo
              name={pharmacy?.name ?? 'MediCare Pharmacy'}
              tagline={pharmacy?.tagline ?? 'Your Health. Our Priority.'}
            />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden h-full items-center gap-1 md:flex" aria-label="Primary">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative flex h-full items-center px-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-emerald-brand after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:bg-emerald-brand'
                      : 'text-slate-600 hover:text-slate-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {isHome && (
              <a
                href="#contact"
                className="flex h-full items-center px-3.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
              >
                Contact
              </a>
            )}
          </nav>

          {/* Right Actions */}
          <div className="hidden items-center gap-2.5 md:flex">
            {pharmacy && (
              <a
                href={`tel:${sanitizePhoneForLink(pharmacy.phone)}`}
                className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:border-slate-300 hover:bg-slate-50"
              >
                <Phone className="h-4 w-4 text-emerald-brand" />
                <span className="hidden lg:inline">{pharmacy.phone}</span>
                <span className="lg:hidden">Call</span>
              </a>
            )}
            <Link
              to="/inventory"
              className="btn-tactile inline-flex items-center justify-center rounded-xl bg-emerald-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-brand-hover"
            >
              Check Availability
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="btn-tactile inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 md:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        <ScrollProgressBar />

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="animate-fade-in border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-brand'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <LayoutDashboard className="h-4 w-4 text-emerald-brand" />
                Admin Dashboard Demo
              </Link>
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4">
              <Link
                to="/inventory"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center justify-center rounded-xl bg-emerald-brand px-4 py-2.5 text-sm font-semibold text-white"
              >
                View Medicine Inventory
              </Link>
              {pharmacy && (
                <a
                  href={`tel:${sanitizePhoneForLink(pharmacy.phone)}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700"
                >
                  <Phone className="h-4 w-4 text-emerald-brand" />
                  Call {pharmacy.phone}
                </a>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="no-print border-t border-slate-200 bg-slate-50 text-slate-600">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand Column */}
            <div className="lg:col-span-1">
              <BrandLogo
                name={pharmacy?.name ?? 'MediCare Pharmacy'}
                tagline={pharmacy?.tagline ?? 'Your Health. Our Priority.'}
                compact
              />
              <p className="mt-4 text-sm leading-relaxed text-slate-600">
                Public pharmacy transparency portal offering verified licence credentials,
                registered pharmacist details, and regularly updated medicine availability.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200/80">
                <ShieldCheck className="h-3.5 w-3.5" />
                Licensed Retail Pharmacy (Demo)
              </div>
            </div>

            {/* Pharmacy Credentials */}
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Pharmacy Details
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-brand" />
                  <span>
                    {pharmacy?.addressLine1}, {pharmacy?.addressLine2}, {pharmacy?.city},{' '}
                    {pharmacy?.state} – {pharmacy?.pincode}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-emerald-brand" />
                  <span>DL No: {pharmacy?.drugLicenceNo}</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-brand" />
                  <span>
                    Pharmacist: {pharmacist?.name} ({pharmacist?.registrationNumber})
                  </span>
                </li>
              </ul>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Important Links
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/" className="transition-colors hover:text-emerald-brand">
                    Home &amp; Credentials
                  </Link>
                </li>
                <li>
                  <Link to="/inventory" className="transition-colors hover:text-emerald-brand">
                    Medicine Availability Portal
                  </Link>
                </li>
                <li>
                  <Link to="/packages" className="transition-colors hover:text-emerald-brand">
                    Website Packages &amp; Pricing
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="transition-colors hover:text-emerald-brand">
                    Admin Inventory Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    to="/admin/qr-code"
                    className="transition-colors hover:text-emerald-brand"
                  >
                    Printable QR Poster Preview
                  </Link>
                </li>
              </ul>
            </div>

            {/* Working Hours & Last Updated */}
            <div>
              <h3 className="font-display text-sm font-bold text-slate-900">
                Working Hours
              </h3>
              <div className="mt-4 space-y-2 text-sm">
                <p className="flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-emerald-brand" />
                  <span>{pharmacy?.workingHoursWeekdays}</span>
                </p>
                <p className="pl-6 text-slate-600">{pharmacy?.workingHoursSunday}</p>
                {pharmacy && (
                  <p className="pt-1 font-medium text-slate-900">
                    Phone:{' '}
                    <a
                      href={`tel:${sanitizePhoneForLink(pharmacy.phone)}`}
                      className="text-emerald-brand hover:underline"
                    >
                      {pharmacy.phone}
                    </a>
                  </p>
                )}
              </div>
              {lastInventoryUpdateAt && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
                  <p className="font-semibold text-slate-700">Last Inventory Updated</p>
                  <p className="mt-0.5 text-slate-500">
                    {formatDateTime(lastInventoryUpdateAt)}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Legal & Demo Disclaimer */}
          <div className="mt-10 rounded-xl border border-slate-200/90 bg-white p-4 text-xs leading-relaxed text-slate-500">
            <strong className="font-semibold text-slate-700">
              Disclaimer &amp; Demonstration Notice:
            </strong>{' '}
            This portal is for informational transparency only and does{' '}
            <strong className="font-medium text-slate-700">
              not facilitate online medicine sales, e-prescriptions, shopping carts, or home delivery checkout
            </strong>
            . Medicine availability and indicative MRP are subject to physical confirmation at the
            pharmacy counter. All licence numbers, registration IDs, names, addresses, and inventory
            records shown on this site are fictional demonstration data created for product showcase purposes.
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} {pharmacy?.name ?? 'MediCare Pharmacy'},{' '}
              {pharmacy?.city ?? 'Lucknow'}. Demonstration Website.
            </p>
            <p>Built for Indian independent &amp; hospital pharmacies.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
