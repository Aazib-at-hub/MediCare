import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  Info,
  Phone,
  MessageCircle,
  RotateCcw,
  AlertCircle,
  PackageSearch,
} from 'lucide-react';
import { usePharmacy } from '../context/PharmacyContext';
import {
  buildWhatsAppUrl,
  formatCurrencyInr,
  formatDate,
  formatDateTime,
  sanitizePhoneForLink,
} from '../lib/format';
import {
  AVAILABILITY_STATUSES,
  MEDICINE_CATEGORIES,
  type AvailabilityStatus,
  type MedicineCategory,
} from '../types/pharmacy';
import { AvailabilityBadge } from '../components/ui/AvailabilityBadge';
import {
  InventoryCardsSkeleton,
  InventoryTableSkeleton,
} from '../components/ui/Skeleton';
import { Reveal } from '../components/motion/Reveal';
import { DosageFormVisual } from '../components/ui/DosageFormVisual';
import { getDosageFormLabel, resolveMedicineDosageForm } from '../lib/dosageForm';

type SortOption = 'name-asc' | 'name-desc' | 'updated-desc' | 'availability';

const availabilityRank: Record<AvailabilityStatus, number> = {
  'In Stock': 0,
  'Limited Stock': 1,
  'Out of Stock': 2,
};

export function InventoryPage() {
  const {
    pharmacy,
    publicMedicines,
    lastInventoryUpdateAt,
    isLoading,
    error,
    retryLoad,
    simulateRefresh,
  } = usePharmacy();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') ?? 'All';
  const validInitialCategory = MEDICINE_CATEGORIES.includes(
    initialCategory as MedicineCategory
  )
    ? initialCategory
    : 'All';

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    validInitialCategory
  );
  const [selectedAvailability, setSelectedAvailability] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat && MEDICINE_CATEGORIES.includes(paramCat as MedicineCategory)) {
      setSelectedCategory(paramCat);
    }
  }, [searchParams]);

  const counts = useMemo(() => {
    return {
      total: publicMedicines.length,
      inStock: publicMedicines.filter((m) => m.availability === 'In Stock').length,
      limited: publicMedicines.filter((m) => m.availability === 'Limited Stock')
        .length,
      outOfStock: publicMedicines.filter((m) => m.availability === 'Out of Stock')
        .length,
    };
  }, [publicMedicines]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = publicMedicines.filter((med) => {
      if (selectedCategory !== 'All' && med.category !== selectedCategory) {
        return false;
      }
      if (
        selectedAvailability !== 'All' &&
        med.availability !== selectedAvailability
      ) {
        return false;
      }
      if (!q) return true;
      return (
        med.name.toLowerCase().includes(q) ||
        med.brandName.toLowerCase().includes(q) ||
        med.genericName.toLowerCase().includes(q) ||
        med.manufacturer.toLowerCase().includes(q) ||
        med.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'updated-desc':
          return b.lastUpdated.localeCompare(a.lastUpdated);
        case 'availability':
          return (
            availabilityRank[a.availability] - availabilityRank[b.availability] ||
            a.name.localeCompare(b.name)
          );
        case 'name-asc':
        default:
          return a.name.localeCompare(b.name);
      }
    });
  }, [publicMedicines, query, selectedCategory, selectedAvailability, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('All');
    setSelectedAvailability('All');
    setSortBy('name-asc');
    if (searchParams.has('category')) {
      setSearchParams({});
    }
  };

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    if (value === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: value });
    }
  };

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedAvailability !== 'All';

  return (
    <div className="bg-surface-subtle/60 pb-16">
      {/* Header Band */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="grid grid-cols-12 items-end gap-y-5 lg:gap-x-8">
            <Reveal className="col-span-12 lg:col-span-8">
              <p className="type-eyebrow">Public Transparency Portal</p>
              <h1 className="type-h2 mt-2 text-slate-900 sm:text-[2.6rem]">
                Medicine Availability
              </h1>
              <p className="type-lead mt-2.5 max-w-2xl">
                Search indicative availability, generic composition, manufacturer, and
                authorised MRP reference at {pharmacy?.name ?? 'MediCare Pharmacy'},{' '}
                {pharmacy?.city ?? 'Lucknow'}.
              </p>
            </Reveal>

            <Reveal
              delay={80}
              className="col-span-12 flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end"
            >
              {lastInventoryUpdateAt && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
                  <span className="text-slate-500">Updated: </span>
                  <span className="font-semibold text-slate-800">
                    {formatDateTime(lastInventoryUpdateAt)}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => void simulateRefresh()}
                disabled={isLoading}
                className="btn-tactile inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-brand/30 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 text-emerald-brand ${
                    isLoading ? 'animate-spin' : ''
                  }`}
                />
                Refresh
              </button>
            </Reveal>
          </div>

          {/* Summary Filter Cards — Strict Single Accent (Emerald Active Ring) */}
          <div className="mt-8 grid grid-cols-12 gap-3">
            {[
              { key: 'All', label: 'Total Listed', count: counts.total },
              { key: 'In Stock', label: 'In Stock', count: counts.inStock },
              { key: 'Limited Stock', label: 'Limited Stock', count: counts.limited },
              { key: 'Out of Stock', label: 'Out of Stock', count: counts.outOfStock },
            ].map((tile) => {
              const active = selectedAvailability === tile.key;
              return (
                <button
                  key={tile.key}
                  type="button"
                  onClick={() => setSelectedAvailability(tile.key)}
                  className={`btn-tactile col-span-6 rounded-xl border p-4 text-left sm:col-span-3 ${
                    active
                      ? 'border-emerald-brand bg-mint-soft/75 ring-1 ring-emerald-brand/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <p
                    className={`text-xs font-semibold ${
                      active ? 'text-emerald-brand' : 'text-slate-500'
                    }`}
                  >
                    {tile.label}
                  </p>
                  <p
                    className={`mt-1.5 font-display text-2xl font-bold tabular-nums ${
                      active ? 'text-emerald-brand' : 'text-slate-900'
                    }`}
                  >
                    {tile.count}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-5 px-4 pt-6 sm:px-6 lg:px-8">
        {/* Non-E-Pharmacy Disclaimer Banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-mint-soft px-4 py-3.5 text-sm text-emerald-950">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-emerald-brand" />
          <div className="leading-relaxed">
            <strong className="font-semibold">
              Information Portal Only — No Online Ordering:
            </strong>{' '}
            Medicine availability displayed here is indicative and{' '}
            <strong className="font-semibold">
              subject to physical confirmation with the pharmacy counter
            </strong>
            . Prescription medicines require a valid doctor&apos;s prescription in person.
            Indicative prices are shown only where authorised for public display.
          </div>
        </div>

        {/* Search, Filter & Sort Toolbar */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicine, brand, generic, or manufacturer..."
                aria-label="Search medicines"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                aria-label="Filter by category"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              >
                <option value="All">All Categories</option>
                {MEDICINE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={selectedAvailability}
                onChange={(e) => setSelectedAvailability(e.target.value)}
                aria-label="Filter by availability"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              >
                <option value="All">All Statuses</option>
                {AVAILABILITY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort medicines"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              >
                <option value="name-asc">Name: A – Z</option>
                <option value="name-desc">Name: Z – A</option>
                <option value="updated-desc">Recently Updated</option>
                <option value="availability">By Availability</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              Showing <strong className="font-semibold text-slate-800">{filtered.length}</strong>{' '}
              of {publicMedicines.length} medicines
              {selectedCategory !== 'All' && (
                <span> in {selectedCategory}</span>
              )}
              {selectedAvailability !== 'All' && (
                <span> ({selectedAvailability})</span>
              )}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-emerald-brand hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-white px-6 py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
              Could not load medicine records
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={() => void retryLoad()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-brand-hover"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        )}

        {/* Loading State */}
        {!error && isLoading && (
          <>
            <div className="hidden md:block">
              <InventoryTableSkeleton />
            </div>
            <div className="md:hidden">
              <InventoryCardsSkeleton />
            </div>
          </>
        )}

        {/* Empty Search State */}
        {!error && !isLoading && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <PackageSearch className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
              No matching medicines found
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              Try a different brand name, generic salt, or clear the active category and
              availability filters. You can also call the pharmacy to inquire directly.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-brand-hover"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Filters
              </button>
              {pharmacy && (
                <a
                  href={`tel:${sanitizePhoneForLink(pharmacy.phone)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Phone className="h-4 w-4 text-emerald-brand" />
                  Call to Inquire
                </a>
              )}
            </div>
          </div>
        )}

        {/* Desktop Responsive Table */}
        {!error && !isLoading && filtered.length > 0 && (
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs md:block">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    <th className="px-5 py-3.5">Medicine / Brand</th>
                    <th className="px-4 py-3.5">Generic Name</th>
                    <th className="px-4 py-3.5">Manufacturer</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Availability</th>
                    <th className="px-4 py-3.5 text-right">Indicative MRP</th>
                    <th className="px-5 py-3.5 text-right">Last Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((med) => {
                    const formId = resolveMedicineDosageForm(med);
                    return (
                      <tr
                        key={med.id}
                        className="border-l-2 border-l-transparent transition-colors hover:border-l-emerald-brand hover:bg-mint-soft/35"
                      >
                        <td className="px-5 py-4 align-top">
                          <div className="flex items-start gap-3">
                            <DosageFormVisual form={formId} size="sm" />
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900">{med.name}</p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {med.brandName} • {med.packSize}
                              </p>
                              <p className="mt-0.5 text-[11px] font-medium text-emerald-brand/80">
                                {getDosageFormLabel(formId)}
                              </p>
                            </div>
                          </div>
                        </td>
                      <td className="max-w-[240px] px-4 py-4 align-top text-xs leading-relaxed text-slate-700">
                        {med.genericName}
                      </td>
                      <td className="px-4 py-4 align-top text-xs text-slate-600">
                        {med.manufacturer}
                      </td>
                      <td className="px-4 py-4 align-top">
                        <span className="inline-flex rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 whitespace-nowrap">
                          {med.category}
                        </span>
                      </td>
                      <td className="px-4 py-4 align-top">
                        <AvailabilityBadge status={med.availability} />
                      </td>
                      <td className="px-4 py-4 text-right align-top">
                        {med.showPrice ? (
                          <span className="font-semibold text-slate-900 tabular-nums">
                            {formatCurrencyInr(med.priceMrp)}
                          </span>
                        ) : (
                          <span className="text-xs italic text-slate-400">
                            Confirm at counter
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right align-top text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(med.lastUpdated)}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Mobile Cards View */}
        {!error && !isLoading && filtered.length > 0 && (
          <div className="grid gap-3 md:hidden">
            {filtered.map((med, i) => {
              const waUrl = pharmacy
                ? buildWhatsAppUrl(
                    pharmacy.whatsapp,
                    `Hello ${pharmacy.name}, please confirm availability for "${med.name}" (${med.packSize}).`
                  )
                : '#';
              return (
                <Reveal key={med.id} delay={Math.min(i * 40, 240)}>
                  <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-emerald-brand/25">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <DosageFormVisual
                        form={resolveMedicineDosageForm(med)}
                        size="md"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-bold text-slate-900">
                          {med.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {med.brandName} • {med.packSize}
                        </p>
                      </div>
                    </div>
                    <AvailabilityBadge status={med.availability} compact />
                  </div>

                  <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Generic</dt>
                      <dd className="text-right font-medium text-slate-800">
                        {med.genericName}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Manufacturer</dt>
                      <dd className="text-right text-slate-700">{med.manufacturer}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Category</dt>
                      <dd className="font-medium text-slate-700">{med.category}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-slate-500">Indicative MRP</dt>
                      <dd className="font-semibold text-slate-900">
                        {med.showPrice
                          ? formatCurrencyInr(med.priceMrp)
                          : 'Confirm at counter'}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-[11px] text-slate-500">
                      Updated {formatDate(med.lastUpdated)}
                    </span>
                    {pharmacy && (
                      <div className="flex items-center gap-2">
                        <a
                          href={`tel:${sanitizePhoneForLink(pharmacy.phone)}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"
                        >
                          <Phone className="h-3 w-3 text-emerald-brand" />
                          Call
                        </a>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg bg-mint-soft px-2.5 py-1.5 text-[11px] font-semibold text-emerald-brand"
                        >
                          <MessageCircle className="h-3 w-3" />
                          Confirm
                        </a>
                      </div>
                    )}
                  </div>
                </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
