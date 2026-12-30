import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Pill,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RefreshCw,
  ArrowRight,
  MessageCircle,
  QrCode,
  Building2,
  Plus,
  History,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { formatDateTime } from '../../lib/format';
import { MEDICINE_CATEGORIES } from '../../types/pharmacy';

export function AdminDashboardPage() {
  const {
    medicines,
    inventoryUpdates,
    whatsappRequests,
    lastInventoryUpdateAt,
  } = usePharmacy();

  const metrics = useMemo(() => {
    const total = medicines.length;
    const inStock = medicines.filter((m) => m.availability === 'In Stock').length;
    const limited = medicines.filter((m) => m.availability === 'Limited Stock').length;
    const outOfStock = medicines.filter((m) => m.availability === 'Out of Stock').length;
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentlyUpdated = medicines.filter(
      (m) => new Date(m.lastUpdated).getTime() >= sevenDaysAgo
    ).length;

    return {
      total,
      available: inStock + limited,
      inStock,
      limited,
      outOfStock,
      recentlyUpdated,
    };
  }, [medicines]);

  const categoryBreakdown = useMemo(() => {
    return MEDICINE_CATEGORIES.map((category) => {
      const items = medicines.filter((m) => m.category === category);
      const inStock = items.filter((m) => m.availability === 'In Stock').length;
      const limited = items.filter((m) => m.availability === 'Limited Stock').length;
      const out = items.filter((m) => m.availability === 'Out of Stock').length;
      return { category, total: items.length, inStock, limited, out };
    });
  }, [medicines]);

  const pendingOrSubmitted = useMemo(() => {
    return whatsappRequests.filter(
      (r) => r.status === 'Pending' || r.status === 'Submitted'
    );
  }, [whatsappRequests]);

  const recentUpdates = inventoryUpdates.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Records</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <Pill className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">
            {metrics.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across 6 categories</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Available</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-mint-soft text-emerald-brand">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-emerald-brand">
            {metrics.available}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {metrics.inStock} in stock • {metrics.limited} limited
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Out of Stock</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-rose-600">
            {metrics.outOfStock}
          </p>
          <p className="mt-1 text-xs text-slate-500">Needs restock review</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Recently Updated</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
              <RefreshCw className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">
            {metrics.recentlyUpdated}
          </p>
          <p className="mt-1 text-xs text-slate-500">Updated in last 7 days</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Last Sync</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-sm font-bold leading-snug text-slate-900">
            {lastInventoryUpdateAt
              ? formatDateTime(lastInventoryUpdateAt)
              : 'Not yet updated'}
          </p>
          <p className="mt-1 text-xs text-slate-500">Public portal live timestamp</p>
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Category Stock Health */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Category Stock Health
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Breakdown of in-stock, limited, and out-of-stock records
              </p>
            </div>
            <Link
              to="/admin/medicines"
              className="text-xs font-semibold text-emerald-brand hover:underline"
            >
              Manage Stock →
            </Link>
          </div>

          <div className="mt-5 space-y-4">
            {categoryBreakdown.map(({ category, total, inStock, limited, out }) => {
              const safeTotal = total || 1;
              return (
                <div key={category}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{category}</span>
                    <span className="text-slate-500">
                      <span className="font-semibold text-emerald-700">{inStock}</span>{' '}
                      in •{' '}
                      <span className="font-semibold text-amber-600">{limited}</span>{' '}
                      low • <span className="font-semibold text-rose-600">{out}</span> out
                    </span>
                  </div>
                  <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="bg-emerald-600 transition-all"
                      style={{ width: `${(inStock / safeTotal) * 100}%` }}
                    />
                    <div
                      className="bg-amber-400 transition-all"
                      style={{ width: `${(limited / safeTotal) * 100}%` }}
                    />
                    <div
                      className="bg-rose-400 transition-all"
                      style={{ width: `${(out / safeTotal) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Quick Actions & WhatsApp Service Card */}
        <section className="flex flex-col gap-5 lg:col-span-5">
          <div className="rounded-2xl border border-emerald-200 bg-mint-soft/75 p-5 shadow-xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-emerald-brand uppercase">
                  Weekly Managed Workflow
                </p>
                <h2 className="mt-1 font-display text-base font-bold text-slate-900">
                  WhatsApp Stock Collection
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {pendingOrSubmitted.length} active request
                  {pendingOrSubmitted.length === 1 ? '' : 's'} ready for action or review.
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-brand text-white">
                <MessageCircle className="h-5 w-5" />
              </span>
            </div>
            <Link
              to="/admin/updates"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-brand px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-brand-hover"
            >
              Prepare WhatsApp Update Request
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="font-display text-base font-bold text-slate-900">
              Quick Actions
            </h2>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <Link
                to="/admin/medicines"
                className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-emerald-200 hover:bg-mint-soft/40"
              >
                <Plus className="h-4.5 w-4.5 text-emerald-brand" />
                <span className="text-xs font-semibold text-slate-800">
                  Add / Edit Medicine
                </span>
              </Link>
              <Link
                to="/admin/updates"
                className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-emerald-200 hover:bg-mint-soft/40"
              >
                <History className="h-4.5 w-4.5 text-emerald-brand" />
                <span className="text-xs font-semibold text-slate-800">
                  View Update History
                </span>
              </Link>
              <Link
                to="/admin/profile"
                className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-emerald-200 hover:bg-mint-soft/40"
              >
                <Building2 className="h-4.5 w-4.5 text-emerald-brand" />
                <span className="text-xs font-semibold text-slate-800">
                  Pharmacy Profile
                </span>
              </Link>
              <Link
                to="/admin/qr-code"
                className="flex flex-col gap-2 rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-emerald-200 hover:bg-mint-soft/40"
              >
                <QrCode className="h-4.5 w-4.5 text-emerald-brand" />
                <span className="text-xs font-semibold text-slate-800">
                  QR Code Poster
                </span>
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Inventory Update Activity */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Recent Inventory Update Activity
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Latest stock changes published to the transparency portal
            </p>
          </div>
          <Link
            to="/admin/updates"
            className="text-xs font-semibold text-emerald-brand hover:underline"
          >
            Full Audit Log →
          </Link>
        </div>

        <div className="divide-y divide-slate-100">
          {recentUpdates.map((update) => (
            <div
              key={update.id}
              className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                    {update.source}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDateTime(update.updatedAt)}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-slate-900">
                  {update.notes || `${update.medicinesUpdatedCount} medicine(s) updated`}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  {update.changes.slice(0, 3).map((ch, idx) => (
                    <span key={`${update.id}-${idx}`}>
                      <strong className="font-medium text-slate-700">
                        {ch.medicineName}:
                      </strong>{' '}
                      {ch.previousStock} →{' '}
                      <span className="font-semibold text-emerald-700">
                        {ch.newStock}
                      </span>
                    </span>
                  ))}
                  {update.changes.length > 3 && (
                    <span className="italic">+{update.changes.length - 3} more</span>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-xs font-semibold text-slate-800">
                  {update.medicinesUpdatedCount} record
                  {update.medicinesUpdatedCount === 1 ? '' : 's'}
                </p>
                <p className="text-[11px] text-slate-500">by {update.adminName}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
