import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Navigation,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Clock,
  FileBadge2,
  ClipboardCheck,
  MessageCircle,
  Copy,
  Check,
  Pill,
  HeartPulse,
  Sparkles,
  Stethoscope,
  Wind,
  Cross,
  ExternalLink,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import { useToast } from '../context/ToastContext';
import { useScrollParallaxVar } from '../hooks/useScrollMotion';
import {
  buildWhatsAppUrl,
  formatDateTime,
  getPharmacyOpenStatus,
  sanitizePhoneForLink,
} from '../lib/format';
import { MEDICINE_CATEGORIES, type MedicineCategory } from '../types/pharmacy';
import { Skeleton } from '../components/ui/Skeleton';
import { WebGLHeroCanvas } from '../components/motion/WebGLHeroCanvas';
import { Reveal } from '../components/motion/Reveal';
import { SpotlightCard } from '../components/motion/SpotlightCard';

const categoryMeta: Record<
  MedicineCategory,
  { icon: typeof Pill; description: string }
> = {
  'Pain Relief': {
    icon: HeartPulse,
    description: 'Analgesics, fever care & topical gels',
  },
  'General Healthcare': {
    icon: Stethoscope,
    description: 'ORS, monitors, antiseptics & daily care',
  },
  Vitamins: {
    icon: Sparkles,
    description: 'Calcium, Vitamin D3, B-complex & zinc',
  },
  'Gastrointestinal Care': {
    icon: Pill,
    description: 'Antacids, probiotics & digestive support',
  },
  'Allergy Care': {
    icon: Wind,
    description: 'Antihistamines & nasal relief',
  },
  'First Aid': {
    icon: Cross,
    description: 'Bandages, sterile gauze & wound creams',
  },
};

export function HomePage() {
  const { pharmacy, pharmacist, publicMedicines, lastInventoryUpdateAt, isLoading } =
    usePharmacy();
  const { showToast } = useToast();

  const heroRef = useRef<HTMLElement | null>(null);
  useScrollParallaxVar(heroRef);

  const [licenceCopied, setLicenceCopied] = useState(false);
  const [addressCopied, setAddressCopied] = useState(false);

  const openStatus = useMemo(() => getPharmacyOpenStatus(), []);

  const stats = useMemo(() => {
    const inStock = publicMedicines.filter((m) => m.availability === 'In Stock').length;
    const limited = publicMedicines.filter(
      (m) => m.availability === 'Limited Stock'
    ).length;
    const outOfStock = publicMedicines.filter(
      (m) => m.availability === 'Out of Stock'
    ).length;
    return {
      total: publicMedicines.length,
      inStock,
      limited,
      outOfStock,
    };
  }, [publicMedicines]);

  const categoryCounts = useMemo(() => {
    return MEDICINE_CATEGORIES.map((category) => {
      const items = publicMedicines.filter((m) => m.category === category);
      const available = items.filter((m) => m.availability !== 'Out of Stock').length;
      return {
        category,
        total: items.length,
        available,
      };
    });
  }, [publicMedicines]);

  const handleCopyAddress = async () => {
    if (!pharmacy) return;
    const fullAddress = `${pharmacy.name}, ${pharmacy.addressLine1}, ${pharmacy.addressLine2}, ${pharmacy.city}, ${pharmacy.state} - ${pharmacy.pincode}`;
    try {
      await navigator.clipboard.writeText(fullAddress);
      setAddressCopied(true);
      showToast({
        type: 'success',
        title: 'Address copied',
        description: 'Full pharmacy address copied to clipboard.',
      });
      window.setTimeout(() => setAddressCopied(false), 1800);
    } catch {
      showToast({
        type: 'info',
        title: 'Address ready',
        description: fullAddress,
      });
    }
  };

  const handleCopyLicence = async () => {
    if (!pharmacy) return;
    try {
      await navigator.clipboard.writeText(pharmacy.drugLicenceNo);
      setLicenceCopied(true);
      showToast({
        type: 'success',
        title: 'Licence number copied',
        description: pharmacy.drugLicenceNo,
      });
      window.setTimeout(() => setLicenceCopied(false), 1800);
    } catch {
      showToast({
        type: 'info',
        title: 'Drug Licence No.',
        description: pharmacy.drugLicenceNo,
      });
    }
  };

  if (isLoading && !pharmacy) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-12 items-center gap-8">
          <div className="col-span-12 space-y-5 lg:col-span-7">
            <Skeleton className="h-7 w-56 rounded-full" />
            <Skeleton className="h-14 w-4/5" />
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-20 w-full" />
            <div className="flex gap-3">
              <Skeleton className="h-12 w-48 rounded-xl" />
              <Skeleton className="h-12 w-32 rounded-xl" />
            </div>
          </div>
          <Skeleton className="col-span-12 aspect-[4/3] w-full rounded-3xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  if (!pharmacy || !pharmacist) return null;

  const whatsappInquiryUrl = buildWhatsAppUrl(
    pharmacy.whatsapp,
    `Hello ${pharmacy.name}, I would like to confirm the availability of a medicine at your Gomti Nagar, Lucknow store.`
  );

  const trustPillars = [
    {
      index: '01',
      icon: FileBadge2,
      title: 'Licensed Pharmacy',
      body: 'Retail drug licences publicly displayed for patient assurance and regulatory transparency.',
      meta: `Valid until ${pharmacy.licenceValidUntil}`,
    },
    {
      index: '02',
      icon: UserCheck,
      title: 'Registered Pharmacist',
      body: 'Every prescription is reviewed under supervision of a qualified, registered pharmacist on duty.',
      meta: pharmacist.name,
    },
    {
      index: '03',
      icon: ClipboardCheck,
      title: 'Professional Service',
      body: 'Authentic batch-tracked medicines, storage hygiene, and clear dosage guidance at the counter.',
      meta: 'In-store verification & counselling',
    },
    {
      index: '04',
      icon: Clock,
      title: 'Working Hours',
      body: `${pharmacy.workingHoursWeekdays} · ${pharmacy.workingHoursSunday}`,
      meta: `${openStatus.label} · ${openStatus.subLabel}`,
    },
  ];

  return (
    <div className="bg-white">
      {/* 00. WebGL Hero Section — Strict 12-Column Architectural Grid */}
      <section
        ref={heroRef}
        className="relative overflow-hidden border-b border-slate-200/70 bg-white"
        style={{ '--scroll-p': '0' } as React.CSSProperties}
      >
        <WebGLHeroCanvas />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
          <div className="grid grid-cols-12 items-center gap-y-10 lg:gap-x-10">
            {/* Left 7 Columns: Type Hierarchy & Actions */}
            <div className="col-span-12 lg:col-span-7">
              <Reveal delay={0} direction="up">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-brand/15 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-emerald-brand shadow-xs backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-brand live-dot-pulse" />
                  <span>Licensed Retail Pharmacy · {pharmacy.city}</span>
                </div>
              </Reveal>

              <Reveal delay={60} direction="up">
                <h1 className="type-display mt-6 text-slate-900">
                  {pharmacy.name}
                </h1>
              </Reveal>

              <Reveal delay={120} direction="up">
                <p className="mt-3 font-display text-xl font-semibold tracking-tight text-emerald-brand sm:text-2xl">
                  {pharmacy.tagline}
                </p>
              </Reveal>

              <Reveal delay={170} direction="up">
                <p className="type-lead mt-4 max-w-xl">
                  A trusted independent pharmacy serving Gomti Nagar, Lucknow with genuine
                  medicines, verified pharmacist supervision, and transparent public access
                  to our licensing details and indicative medicine availability.
                </p>
              </Reveal>

              <Reveal delay={220} direction="up">
                <div className="mt-6 flex items-start gap-2.5 text-sm font-medium text-slate-700">
                  <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-brand" />
                  <span>
                    {pharmacy.addressLine1}, {pharmacy.addressLine2}, {pharmacy.city},{' '}
                    {pharmacy.state} – {pharmacy.pincode}
                  </span>
                </div>
              </Reveal>

              <Reveal delay={270} direction="up">
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    to="/inventory"
                    className="btn-tactile group inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-brand px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-brand-hover hover:shadow-md"
                  >
                    View Medicine Inventory
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                  <a
                    href={`tel:${sanitizePhoneForLink(pharmacy.phone)}`}
                    className="btn-tactile inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-5 py-3.5 text-sm font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50"
                  >
                    <Phone className="h-4 w-4 text-emerald-brand" />
                    Contact
                  </a>
                  <a
                    href={pharmacy.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactile inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-5 py-3.5 text-sm font-semibold text-slate-800 hover:border-slate-300 hover:bg-slate-50"
                  >
                    <Navigation className="h-4 w-4 text-emerald-brand" />
                    Directions
                  </a>
                </div>
              </Reveal>

              {/* 3-Column Architectural Metric Strip */}
              <Reveal delay={330} direction="up">
                <div className="mt-10 grid max-w-xl grid-cols-3 divide-x divide-slate-200 border-t border-slate-200/80 pt-5">
                  <div className="pr-4">
                    <p className="font-display text-2xl font-bold text-slate-900 tabular-nums sm:text-[26px]">
                      {stats.total}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">Medicines listed</p>
                  </div>
                  <div className="px-4">
                    <p className="font-display text-2xl font-bold text-emerald-brand tabular-nums sm:text-[26px]">
                      {stats.inStock + stats.limited}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">Available today</p>
                  </div>
                  <div className="pl-4">
                    <p className="font-display text-2xl font-bold text-slate-900 tabular-nums sm:text-[26px]">
                      0
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">Online checkout</p>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* Right 5 Columns: Scroll-Linked Parallax Editorial Frame */}
            <div className="col-span-12 lg:col-span-5">
              <Reveal delay={140} direction="none">
                <div className="relative">
                  <div
                    className="will-change-transform"
                    style={{
                      transform: 'translate3d(0, calc(var(--scroll-p, 0) * -22px), 0)',
                    }}
                  >
                    <div className="group overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-100 shadow-xl shadow-slate-900/5">
                      <img
                        src="/images/pharmacy-hero.jpg"
                        alt="Modern brightly lit interior of MediCare Pharmacy with clean shelves and emerald architectural accents"
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] lg:aspect-[5/6]"
                      />
                    </div>
                  </div>

                  {/* Counter-Parallax Floating Live Status Card */}
                  <div
                    className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white/95 p-4 shadow-lg shadow-slate-900/5 backdrop-blur-md will-change-transform sm:absolute sm:inset-x-4 sm:-bottom-5 sm:mt-0"
                    style={{
                      transform: 'translate3d(0, calc(var(--scroll-p, 0) * 14px), 0)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint-soft text-emerald-brand">
                        <Clock className="h-5 w-5" />
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              openStatus.isOpen
                                ? 'bg-emerald-brand live-dot-pulse'
                                : 'bg-slate-400'
                            }`}
                          />
                          <p className="text-sm font-bold text-slate-900">
                            {openStatus.label}
                          </p>
                        </div>
                        <p className="text-xs text-slate-500">{openStatus.subLabel}</p>
                      </div>
                    </div>
                    <div className="border-l border-slate-200 pl-4 text-right">
                      <p className="font-display text-lg font-bold leading-none text-emerald-brand tabular-nums">
                        {stats.inStock + stats.limited}
                        <span className="text-xs font-medium text-slate-400">
                          {' '}
                          / {stats.total}
                        </span>
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-slate-500">
                        In stock ratio
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 01. Trust & Service Section — 12-Column Asymmetric Header + 4x3 Grid */}
      <section className="border-b border-slate-100 bg-surface-subtle py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-12 items-end gap-y-4 lg:gap-x-8">
            <Reveal className="col-span-12 lg:col-span-5">
              <p className="type-eyebrow">01 / Public Trust</p>
              <h2 className="type-h2 mt-2.5 text-slate-900">
                Clear, verifiable standards before you visit
              </h2>
            </Reveal>
            <Reveal delay={80} className="col-span-12 lg:col-span-7">
              <p className="type-lead max-w-2xl lg:ml-auto">
                Independent pharmacies earn trust through openness. Every key licence
                credential, pharmacist qualification, and service hour is presented
                clearly in one accessible directory.
              </p>
            </Reveal>
          </div>

          <div className="mt-10 grid grid-cols-12 gap-5">
            {trustPillars.map(({ index, icon: Icon, title, body, meta }, i) => (
              <Reveal
                key={title}
                delay={i * 75}
                className="col-span-12 sm:col-span-6 lg:col-span-3"
              >
                <SpotlightCard className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-mint-soft text-emerald-brand">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-400">
                      {index}
                    </span>
                  </div>
                  <h3 className="type-h3 mt-5 text-slate-900">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                    {body}
                  </p>
                  <p className="mt-5 border-t border-slate-100 pt-3.5 text-xs font-semibold text-emerald-brand">
                    {meta}
                  </p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 02. Official Pharmacy & Registered Pharmacist Information */}
      <section
        id="pharmacy-info"
        className="border-b border-slate-100 bg-white py-16 sm:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-12 items-end gap-y-3 lg:gap-x-8">
            <Reveal className="col-span-12 lg:col-span-7">
              <p className="type-eyebrow">02 / Verified Credentials (Demo Data)</p>
              <h2 className="type-h2 mt-2.5 text-slate-900">
                Pharmacy &amp; Registered Pharmacist Details
              </h2>
            </Reveal>
            <Reveal delay={80} className="col-span-12 lg:col-span-5 lg:text-right">
              {lastInventoryUpdateAt && (
                <p className="text-xs font-medium text-slate-500">
                  Portal last updated:{' '}
                  <span className="text-slate-800">
                    {formatDateTime(lastInventoryUpdateAt)}
                  </span>
                </p>
              )}
            </Reveal>
          </div>

          <div className="mt-10 grid grid-cols-12 gap-6">
            {/* Pharmacy Info Card — 6 Cols */}
            <Reveal delay={40} className="col-span-12 lg:col-span-6">
              <SpotlightCard className="h-full rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                      Establishment Licence Record
                    </span>
                    <h3 className="mt-1 font-display text-xl font-bold text-slate-900">
                      {pharmacy.name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1 text-xs font-semibold text-emerald-brand ring-1 ring-inset ring-mint-border">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Licensed
                  </span>
                </div>

                <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-medium text-slate-500">
                      Complete Address
                    </dt>
                    <dd className="mt-1 font-medium text-slate-900">
                      {pharmacy.addressLine1}, {pharmacy.addressLine2}, {pharmacy.city},{' '}
                      {pharmacy.state} – {pharmacy.pincode}
                    </dd>
                  </div>
                  <div className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-surface-subtle p-3.5 sm:col-span-2">
                    <div className="min-w-0">
                      <dt className="text-xs font-medium text-slate-500">
                        Drug Licence Number (Forms 20B / 21B — Demo)
                      </dt>
                      <dd className="mt-1 break-all font-mono text-sm font-semibold text-emerald-brand">
                        {pharmacy.drugLicenceNo}
                      </dd>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyLicence()}
                      aria-label="Copy drug licence number"
                      className="btn-tactile shrink-0 rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:border-emerald-brand/30 hover:text-emerald-brand"
                    >
                      {licenceCopied ? (
                        <Check className="h-4 w-4 text-emerald-brand" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Licence Holder</dt>
                    <dd className="mt-1 font-medium text-slate-900">
                      {pharmacy.licenceHolderName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">
                      Licence Validity
                    </dt>
                    <dd className="mt-1 font-medium text-slate-900">
                      Valid until {pharmacy.licenceValidUntil}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Contact Email</dt>
                    <dd className="mt-1 break-all font-medium text-slate-900">
                      {pharmacy.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-slate-500">Phone Number</dt>
                    <dd className="mt-1 font-medium text-slate-900">{pharmacy.phone}</dd>
                  </div>
                </dl>
              </SpotlightCard>
            </Reveal>

            {/* Pharmacist Card — 6 Cols */}
            <Reveal delay={120} className="col-span-12 lg:col-span-6">
              <SpotlightCard className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                  <div className="shrink-0 overflow-hidden rounded-2xl border border-slate-200 shadow-xs">
                    <img
                      src={pharmacist.photoUrl}
                      alt={`${pharmacist.name}, Registered Pharmacist at ${pharmacy.name}`}
                      className="h-36 w-36 object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03] sm:h-40 sm:w-40"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-2.5 py-1 text-[11px] font-semibold text-emerald-brand ring-1 ring-inset ring-mint-border">
                      <UserCheck className="h-3.5 w-3.5" />
                      Registered Pharmacist
                    </div>
                    <h3 className="mt-2.5 font-display text-xl font-bold text-slate-900">
                      {pharmacist.name}
                    </h3>
                    <p className="mt-0.5 text-sm font-medium text-slate-600">
                      {pharmacist.qualifications}
                    </p>
                    <div className="mt-3.5 rounded-xl border border-slate-200/80 bg-surface-subtle p-3">
                      <p className="text-[11px] font-medium text-slate-500">
                        Pharmacist Registration Number (Demo)
                      </p>
                      <p className="mt-0.5 font-mono text-sm font-semibold text-emerald-brand">
                        {pharmacist.registrationNumber}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {pharmacist.councilName}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="mt-auto border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-600">
                  {pharmacist.bio}
                </p>
              </SpotlightCard>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 03. Medicine Categories & Availability Preview — Strict Single Accent */}
      <section className="border-b border-slate-100 bg-surface-subtle py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-12 items-end gap-y-4 lg:gap-x-8">
            <Reveal className="col-span-12 lg:col-span-8">
              <p className="type-eyebrow">03 / Medicine Directory</p>
              <h2 className="type-h2 mt-2.5 text-slate-900">
                Browse medicine availability by category
              </h2>
              <p className="type-lead mt-2.5 max-w-2xl">
                Check indicative stock status across essential categories before visiting
                the store. Online orders are not offered on this transparency portal.
              </p>
            </Reveal>
            <Reveal delay={80} className="col-span-12 lg:col-span-4 lg:text-right">
              <Link
                to="/inventory"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-brand hover:underline"
              >
                View all {stats.total} medicines
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-10 grid grid-cols-12 gap-4">
            {categoryCounts.map(({ category, total, available }, i) => {
              const Icon = categoryMeta[category].icon;
              const pct = total > 0 ? Math.round((available / total) * 100) : 0;
              return (
                <Reveal
                  key={category}
                  delay={i * 65}
                  className="col-span-12 sm:col-span-6 lg:col-span-4"
                >
                  <Link
                    to={`/inventory?category=${encodeURIComponent(category)}`}
                    className="group block h-full"
                  >
                    <SpotlightCard className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md">
                      <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-mint-soft text-emerald-brand transition-colors duration-200 group-hover:bg-emerald-brand group-hover:text-white">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="type-h3 text-slate-900 transition-colors group-hover:text-emerald-brand">
                              {category}
                            </h3>
                            <ArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition-all duration-200 group-hover:translate-x-1 group-hover:text-emerald-brand" />
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-slate-500">
                            {categoryMeta[category].description}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-3">
                        <div className="flex items-center justify-between text-xs tabular-nums">
                          <span className="font-semibold text-emerald-brand">
                            {available} available
                          </span>
                          <span className="text-slate-500">{total} listed</span>
                        </div>
                        <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-emerald-brand transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </SpotlightCard>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04. Contact, Hours & Google Maps Section — 12-Column 5/7 Split */}
      <section id="contact" className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <p className="type-eyebrow">04 / Visit &amp; Hours</p>
            <h2 className="type-h2 mt-2.5 text-slate-900">
              Contact, Opening Hours &amp; Location
            </h2>
          </Reveal>

          <div className="mt-10 grid grid-cols-12 gap-6">
            <div className="col-span-12 space-y-5 lg:col-span-5">
              <Reveal delay={40}>
                <SpotlightCard className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <h3 className="type-h3 text-slate-900">Direct Contact</h3>
                  <div className="mt-4 space-y-3">
                    <a
                      href={`tel:${sanitizePhoneForLink(pharmacy.phone)}`}
                      className="btn-tactile flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-800 hover:border-emerald-brand/30 hover:bg-mint-soft/40"
                    >
                      <span className="flex items-center gap-3">
                        <Phone className="h-4.5 w-4.5 text-emerald-brand" />
                        <span>
                          <span className="block text-xs text-slate-500">Store Phone</span>
                          <span className="font-semibold text-slate-900">
                            {pharmacy.phone}
                          </span>
                        </span>
                      </span>
                      <span className="text-xs font-semibold text-emerald-brand">Call</span>
                    </a>

                    <a
                      href={whatsappInquiryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-tactile flex items-center justify-between rounded-xl border border-emerald-brand/20 bg-mint-soft/75 px-4 py-3 text-sm font-medium text-slate-900 hover:bg-mint-soft"
                    >
                      <span className="flex items-center gap-3">
                        <MessageCircle className="h-4.5 w-4.5 text-emerald-brand" />
                        <span>
                          <span className="block text-xs text-emerald-brand/80">
                            WhatsApp Inquiry
                          </span>
                          <span className="font-semibold">{pharmacy.whatsapp}</span>
                        </span>
                      </span>
                      <ExternalLink className="h-4 w-4 text-emerald-brand" />
                    </a>

                    <button
                      type="button"
                      onClick={() => void handleCopyAddress()}
                      className="btn-tactile flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-sm hover:border-slate-300 hover:bg-slate-50"
                    >
                      <span className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-brand" />
                        <span>
                          <span className="block text-xs text-slate-500">Store Address</span>
                          <span className="font-medium text-slate-900">
                            {pharmacy.addressLine1}, {pharmacy.addressLine2},{' '}
                            {pharmacy.city} – {pharmacy.pincode}
                          </span>
                        </span>
                      </span>
                      {addressCopied ? (
                        <Check className="ml-2 h-4 w-4 shrink-0 text-emerald-brand" />
                      ) : (
                        <Copy className="ml-2 h-4 w-4 shrink-0 text-slate-400" />
                      )}
                    </button>
                  </div>
                </SpotlightCard>
              </Reveal>

              <Reveal delay={110}>
                <SpotlightCard className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="type-h3 text-slate-900">Opening Hours</h3>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        openStatus.isOpen
                          ? 'bg-mint-soft text-emerald-brand'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {openStatus.isOpen && (
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-brand live-dot-pulse" />
                      )}
                      {openStatus.label}
                    </span>
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-slate-700">
                    <p className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Monday – Saturday</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        8:00 AM – 10:30 PM
                      </span>
                    </p>
                    <p className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                      <span className="text-slate-500">Sunday</span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        9:30 AM – 9:00 PM
                      </span>
                    </p>
                    <p className="pt-1 text-xs leading-relaxed text-slate-500">
                      {pharmacy.holidayNote}
                    </p>
                  </div>
                </SpotlightCard>
              </Reveal>
            </div>

            {/* Google Maps Embed Card — 7 Cols */}
            <Reveal delay={90} className="col-span-12 lg:col-span-7">
              <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-xs transition-shadow duration-300 hover:shadow-md">
                <div className="relative min-h-[340px] flex-1">
                  <iframe
                    title="MediCare Pharmacy location in Vibhuti Khand, Gomti Nagar, Lucknow"
                    src={pharmacy.googleMapsEmbedUrl}
                    className="h-full min-h-[340px] w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      Vibhuti Khand, Gomti Nagar, Lucknow
                    </p>
                    <p className="text-xs text-slate-500">
                      Near Emerald Arcade · Easy roadside parking
                    </p>
                  </div>
                  <a
                    href={pharmacy.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-emerald-brand px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-brand-hover"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    Open in Google Maps
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
