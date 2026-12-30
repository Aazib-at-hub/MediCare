import { Link } from 'react-router-dom';
import {
  Check,
  X,
  ArrowRight,
  ShieldCheck,
  QrCode,
  LayoutDashboard,
  MessageCircle,
  CalendarCheck,
  FileSearch,
  Globe,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { buildWhatsAppUrl } from '../lib/format';
import { Reveal } from '../components/motion/Reveal';
import { SpotlightCard } from '../components/motion/SpotlightCard';

const comparisonRows = [
  { label: 'Public Pharmacy Website (Mobile Responsive)', a: true, b: true },
  { label: 'Drug Licence & Registered Pharmacist Profile', a: true, b: true },
  { label: 'Contact, WhatsApp Inquiry & Google Maps', a: true, b: true },
  { label: 'Scannable QR Code & Printable Counter Poster', a: true, b: true },
  { label: 'Public Medicine Availability Portal (/inventory)', a: false, b: true },
  { label: 'Secure Admin Inventory Dashboard (/admin)', a: false, b: true },
  { label: 'Add, Edit, Delete & Inline Stock Updates', a: false, b: true },
  { label: 'Bulk CSV Import & Export', a: false, b: true },
  { label: 'Inventory Update History & Audit Log', a: false, b: true },
  { label: 'WhatsApp Stock Collection Workflow', a: false, b: true },
];

export function PackagesPage() {
  const { pharmacy } = usePharmacy();
  const demoInquiryUrl = buildWhatsAppUrl(
    pharmacy?.whatsapp ?? '+919839000142',
    'Hello, I viewed the MediCare Pharmacy website demo and would like to discuss Package B (₹10,000) for my pharmacy.'
  );

  return (
    <div className="bg-white">
      {/* Sales Presentation Hero */}
      <section className="border-b border-slate-100 bg-surface-subtle/80 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-4xl text-center">
            <Reveal delay={0}>
              <div className="inline-flex items-center gap-2 rounded-full border border-mint-border bg-mint-soft px-3.5 py-1.5 text-xs font-semibold text-emerald-brand">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Digital Presence Packages for Indian Pharmacies</span>
              </div>
            </Reveal>
            <Reveal delay={70}>
              <h1 className="type-display mt-6 text-slate-900 sm:text-[3.4rem]">
                Simple, transparent pricing for independent &amp; hospital pharmacies
              </h1>
            </Reveal>
            <Reveal delay={130}>
              <p className="type-lead mx-auto mt-5 max-w-2xl">
                Establish a trustworthy digital presence, display regulatory credentials
                publicly, and let patients check indicative medicine availability before
                visiting your counter — without complex e-pharmacy overhead.
              </p>
            </Reveal>
            <Reveal delay={190}>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/inventory"
                  className="btn-tactile group inline-flex items-center gap-2 rounded-xl bg-emerald-brand px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-brand-hover"
                >
                  Preview Live Inventory Portal
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/admin"
                  className="btn-tactile inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <LayoutDashboard className="h-4 w-4 text-emerald-brand" />
                  Open Admin Dashboard Demo
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Two Core Packages — 12-Column Grid */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-12 gap-8 lg:items-stretch">
            {/* Package A */}
            <Reveal delay={40} className="col-span-12 lg:col-span-6">
              <SpotlightCard className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-8 shadow-xs hover:shadow-md">
                <div>
                  <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                    Package A
                  </span>
                  <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">
                    Basic Pharmacy Website
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    Ideal for pharmacies wanting a credible online identity, verified licence
                    visibility, and effortless Google Maps &amp; WhatsApp discovery.
                  </p>
                </div>

                <div className="my-6 border-y border-slate-100 py-5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-4xl font-extrabold text-slate-900 tabular-nums">
                      ₹5,000
                    </span>
                    <span className="text-sm font-medium text-slate-500">
                      one-time setup
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-emerald-brand">
                    Includes 6 months free maintenance
                  </p>
                </div>

                <ul className="flex-1 space-y-3 text-sm text-slate-700">
                  {[
                    'Modern mobile-responsive public pharmacy website',
                    'Drug licence, proprietor & registered pharmacist profile',
                    'Contact details, WhatsApp button & Google Maps location',
                    'Scannable QR code linking directly to your pharmacy page',
                    'Printable counter poster layout ready for store display',
                  ].map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-emerald-brand">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    to="/"
                    className="btn-tactile inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Preview Package A
                    <ExternalLink className="h-4 w-4" />
                  </Link>
                </div>
              </SpotlightCard>
            </Reveal>

            {/* Package B (Recommended) */}
            <Reveal delay={120} className="col-span-12 lg:col-span-6">
              <div className="relative h-full">
                <div className="absolute -top-3.5 right-6 z-20 inline-flex items-center gap-1.5 rounded-full bg-emerald-brand px-3.5 py-1 text-xs font-semibold text-white shadow-sm">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Recommended
                </div>
                <SpotlightCard className="flex h-full flex-col rounded-3xl border-2 border-emerald-brand bg-white p-8 shadow-xl shadow-emerald-950/5">
                  <div>
                    <span className="inline-flex rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-emerald-brand ring-1 ring-inset ring-mint-border">
                      Package B
                    </span>
                    <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">
                      Website + Inventory Dashboard
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                      Complete transparency platform giving patients searchable medicine
                      availability and your team a clean inventory dashboard with audit logs.
                    </p>
                  </div>

                  <div className="my-6 border-y border-emerald-100 py-5">
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-4xl font-extrabold text-emerald-brand tabular-nums">
                        ₹10,000
                      </span>
                      <span className="text-sm font-medium text-slate-500">
                        one-time setup
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-emerald-brand">
                      Includes 6 months free maintenance &amp; WhatsApp onboarding
                    </p>
                  </div>

                  <ul className="flex-1 space-y-3 text-sm text-slate-700">
                    {[
                      'Everything included in Package A (Website + Credentials + QR)',
                      'Public searchable & filterable medicine availability portal',
                      'Protected Admin Dashboard for medicine & profile management',
                      'Quick inline stock updates + bulk CSV import & export',
                      'Full inventory update history & monthly activity summary',
                      'WhatsApp stock collection workflow & update request tracking',
                    ].map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint-soft text-emerald-brand">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-medium text-slate-800">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                    <Link
                      to="/admin"
                      className="btn-tactile group inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-brand px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-brand-hover"
                    >
                      Try Admin Demo
                      <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </Link>
                    <a
                      href={demoInquiryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-tactile inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-brand/20 bg-mint-soft px-4 py-3 text-sm font-semibold text-emerald-brand hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Request Quote
                    </a>
                  </div>
                </SpotlightCard>
              </div>
            </Reveal>
          </div>

          {/* Maintenance & Hosting Terms Card */}
          <Reveal delay={60}>
            <div className="mt-12 rounded-3xl border border-slate-200 bg-surface-subtle p-6 sm:p-8">
              <div className="grid grid-cols-12 gap-8 lg:items-center">
                <div className="col-span-12 lg:col-span-5">
                  <p className="type-eyebrow">Managed Maintenance Plan</p>
                  <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
                    ₹200 / month
                  </h2>
                  <p className="mt-1 text-sm font-semibold text-emerald-brand">
                    After 6 months of free maintenance
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    Designed so busy pharmacy owners never have to fight with spreadsheets.
                    Simply share your weekly stock sheet on WhatsApp and keep your public
                    portal accurate.
                  </p>
                </div>

                <div className="col-span-12 grid gap-4 sm:grid-cols-2 lg:col-span-7">
                  {[
                    {
                      icon: CalendarCheck,
                      title: '4 Scheduled Updates / Month',
                      desc: 'Weekly medicine availability refresh synced to your live portal.',
                    },
                    {
                      icon: MessageCircle,
                      title: 'WhatsApp Stock Collection',
                      desc: 'Simple reminder messages so owners can reply with stock updates.',
                    },
                    {
                      icon: FileSearch,
                      title: '1 Monthly Website Audit',
                      desc: 'Health check covering links, speed, credentials & mobile layout.',
                    },
                    {
                      icon: Globe,
                      title: 'Basic Content Corrections',
                      desc: 'Timely updates to working hours, phone numbers & notices.',
                    },
                  ].map(({ icon: Icon, title, desc }) => (
                    <SpotlightCard
                      key={title}
                      className="rounded-2xl border border-slate-200 bg-white p-4"
                    >
                      <Icon className="h-5 w-5 text-emerald-brand" />
                      <h3 className="mt-2.5 text-sm font-bold text-slate-900">{title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{desc}</p>
                    </SpotlightCard>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-5 text-xs text-slate-600">
                <span className="font-medium text-slate-800">
                  • Domain registration charges are excluded (billed directly by registrar).
                </span>
                <span className="font-medium text-slate-800">
                  • Vercel hosting is configured through the client&apos;s own account for full ownership.
                </span>
                <span>• No hidden commission on counter sales.</span>
              </div>
            </div>
          </Reveal>

          {/* Comparison Table */}
          <div className="mt-14">
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Package Feature Comparison
            </h2>
            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-5 py-4 font-semibold text-slate-700">Feature</th>
                      <th className="px-5 py-4 text-center font-bold text-slate-900">
                        Package A (₹5,000)
                      </th>
                      <th className="px-5 py-4 text-center font-bold text-emerald-brand">
                        Package B (₹10,000)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {comparisonRows.map((row) => (
                      <tr key={row.label} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 text-slate-700">{row.label}</td>
                        <td className="px-5 py-3.5 text-center">
                          {row.a ? (
                            <Check className="mx-auto h-4.5 w-4.5 text-emerald-600" />
                          ) : (
                            <X className="mx-auto h-4.5 w-4.5 text-slate-300" />
                          )}
                        </td>
                        <td className="px-5 py-3.5 text-center bg-emerald-50/30">
                          {row.b ? (
                            <Check className="mx-auto h-4.5 w-4.5 text-emerald-brand" />
                          ) : (
                            <X className="mx-auto h-4.5 w-4.5 text-slate-300" />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Interactive Demo Launchpad */}
          <div className="mt-14 rounded-3xl bg-emerald-brand-dark px-6 py-10 text-white sm:px-10">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold sm:text-3xl">
                  Walk through the complete live demo
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-emerald-100/90">
                  Every button, filter, CSV uploader, WhatsApp request generator, and QR
                  poster preview works end-to-end inside this browser demo.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
                <Link
                  to="/"
                  className="inline-flex items-center justify-center rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                >
                  Homepage
                </Link>
                <Link
                  to="/inventory"
                  className="inline-flex items-center justify-center rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/20"
                >
                  Public Inventory
                </Link>
                <Link
                  to="/admin"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-400"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Admin Dashboard
                </Link>
                <Link
                  to="/admin/qr-code"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-emerald-brand-dark transition-colors hover:bg-emerald-50"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  QR Poster Preview
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
