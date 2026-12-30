import { useMemo, useState } from 'react';
import {
  MessageCircle,
  Calendar,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Copy,
  ExternalLink,
  Info,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Send,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import {
  buildWhatsAppUrl,
  formatDate,
  formatDateTime,
  formatMonthYear,
} from '../../lib/format';
import type { WhatsAppUpdateRequest } from '../../types/pharmacy';
import { Modal } from '../../components/ui/Modal';

export function AdminUpdatesPage() {
  const {
    pharmacy,
    medicines,
    inventoryUpdates,
    whatsappRequests,
    createWhatsAppRequest,
    applySimulatedWhatsAppSheet,
  } = usePharmacy();
  const { showToast } = useToast();

  // WhatsApp Request Modal
  const [waModalOpen, setWaModalOpen] = useState(false);
  const [ownerPhone, setOwnerPhone] = useState(pharmacy?.whatsapp ?? '+91 98390 00142');
  const [weekLabel, setWeekLabel] = useState('Week 1 — Jan 2027');
  const [waMessage, setWaMessage] = useState('');

  // Simulated Sheet Review Modal
  const [sheetReq, setSheetReq] = useState<WhatsAppUpdateRequest | null>(null);

  // Audit Log Filters
  const [sourceFilter, setSourceFilter] = useState('All');
  const [expandedAuditId, setExpandedAuditId] = useState<string | null>(null);

  const openWaModal = () => {
    const phone = pharmacy?.whatsapp ?? '+91 98390 00142';
    setOwnerPhone(phone);
    const defaultWeek = 'Week 1 — Jan 2027';
    setWeekLabel(defaultWeek);
    setWaMessage(
      `Namaste ${pharmacy?.licenceHolderName ?? 'MediCare Team'},\n\n` +
        `This is your scheduled weekly inventory update reminder for *${pharmacy?.name ?? 'MediCare Pharmacy'}* (${defaultWeek}).\n\n` +
        `Please reply on WhatsApp with your latest stock sheet (CSV/Excel or photo of your counter restock list) so we can keep your public medicine availability portal accurate.\n\n` +
        `Thank you!\n— Managed Pharmacy Portal Team`
    );
    setWaModalOpen(true);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(waMessage);
      showToast({
        type: 'success',
        title: 'Message copied',
        description: 'Ready to paste into WhatsApp.',
      });
    } catch {
      showToast({
        type: 'info',
        title: 'Copy manually',
        description: 'Select the message text to copy.',
      });
    }
  };

  const handleLogRequestSent = () => {
    createWhatsAppRequest(
      weekLabel.trim() || 'Scheduled Weekly Request',
      `Prepared WhatsApp request message sent manually to ${ownerPhone}.`
    );
    showToast({
      type: 'success',
      title: 'Update request logged',
      description: 'Added to your Pending Inventory Update Requests list.',
    });
    setWaModalOpen(false);
  };

  const handleConfirmSheetImport = () => {
    if (!sheetReq) return;
    const { updatedCount } = applySimulatedWhatsAppSheet(sheetReq.id);
    showToast({
      type: 'success',
      title: 'WhatsApp stock sheet imported',
      description: `${updatedCount} medicine records updated and published to /inventory.`,
    });
    setSheetReq(null);
  };

  // Monthly Activity Summary
  const monthlySummary = useMemo(() => {
    const map = new Map<string, { month: string; updates: number; items: number }>();
    for (const upd of inventoryUpdates) {
      const key = upd.updatedAt.slice(0, 7); // YYYY-MM
      const label = formatMonthYear(upd.updatedAt);
      const current = map.get(key) ?? { month: label, updates: 0, items: 0 };
      current.updates += 1;
      current.items += upd.medicinesUpdatedCount;
      map.set(key, current);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([, val]) => val);
  }, [inventoryUpdates]);

  const maxItems = Math.max(...monthlySummary.map((m) => m.items), 1);

  const filteredAudits = useMemo(() => {
    if (sourceFilter === 'All') return inventoryUpdates;
    return inventoryUpdates.filter((u) => u.source === sourceFilter);
  }, [inventoryUpdates, sourceFilter]);

  const waStats = useMemo(() => {
    return {
      completed: whatsappRequests.filter((r) => r.status === 'Completed').length,
      pending: whatsappRequests.filter((r) => r.status === 'Pending').length,
      submitted: whatsappRequests.filter((r) => r.status === 'Submitted').length,
      latestSubmission: whatsappRequests.find((r) => r.submittedAt),
    };
  }, [whatsappRequests]);

  return (
    <div className="space-y-8">
      {/* SECTION 1: WhatsApp Managed Inventory Update Requests */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Inventory Update Requests
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Managed weekly stock collection workflow (4 scheduled updates per month).
            </p>
          </div>
          <button
            type="button"
            onClick={openWaModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-brand-hover"
          >
            <MessageCircle className="h-4 w-4" />
            Prepare WhatsApp Update Request
          </button>
        </div>

        {/* Honest Demo Disclosure */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/75 px-4 py-3 text-xs leading-relaxed text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong className="font-semibold">Demonstration Workflow:</strong> This
            generates a prefilled <code className="font-mono">wa.me</code> message and
            simulates receiving &amp; importing a pharmacy&apos;s stock spreadsheet manually.
            Automated WhatsApp Business API integration is not claimed or enabled in this
            demo.
          </span>
        </div>

        {/* Weekly Schedule Strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { slot: 'Week 1', day: '1st Monday', state: 'Upcoming' },
            { slot: 'Week 2', day: '2nd Monday', state: 'Completed' },
            { slot: 'Week 3', day: '3rd Monday', state: 'Scheduled' },
            { slot: 'Week 4', day: '4th Monday', state: 'Completed' },
          ].map((item) => (
            <div
              key={item.slot}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3.5 shadow-xs"
            >
              <div className="flex items-center gap-3">
                <Calendar className="h-4.5 w-4.5 text-emerald-brand" />
                <div>
                  <p className="text-xs font-bold text-slate-900">{item.slot}</p>
                  <p className="text-[11px] text-slate-500">{item.day}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                  item.state === 'Completed'
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {item.state}
              </span>
            </div>
          ))}
        </div>

        {/* Status Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Latest WhatsApp Submission</p>
            <p className="mt-2 font-display text-base font-bold text-slate-900">
              {waStats.latestSubmission?.fileName ?? 'No submissions yet'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {waStats.latestSubmission?.submittedAt
                ? formatDateTime(waStats.latestSubmission.submittedAt)
                : 'Awaiting next weekly sheet'}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Pending / Ready to Review</p>
            <p className="mt-2 font-display text-2xl font-bold text-amber-600">
              {waStats.pending + waStats.submitted}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {waStats.submitted} sheet ready to import • {waStats.pending} pending reply
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Completed Updates</p>
            <p className="mt-2 font-display text-2xl font-bold text-emerald-brand">
              {waStats.completed}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Synced to public medicine portal
            </p>
          </div>
        </div>

        {/* Requests Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-5 py-3.5">Cycle / Week</th>
                  <th className="px-4 py-3.5">Scheduled Date</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Submission / Notes</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {whatsappRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {req.weekLabel}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {formatDate(req.scheduledDate)}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          req.status === 'Completed'
                            ? 'bg-emerald-50 text-emerald-800'
                            : req.status === 'Submitted'
                            ? 'bg-sky-50 text-sky-800'
                            : 'bg-amber-50 text-amber-800'
                        }`}
                      >
                        {req.status === 'Completed' ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : req.status === 'Submitted' ? (
                          <FileSpreadsheet className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {req.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {req.fileName && (
                        <span className="mb-0.5 block font-mono text-[11px] font-medium text-slate-800">
                          {req.fileName}
                        </span>
                      )}
                      {req.summaryNote}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {req.status === 'Submitted' && req.simulatedChanges ? (
                        <button
                          type="button"
                          onClick={() => setSheetReq(req)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-brand px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-brand-hover"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                          Review &amp; Import Sheet
                        </button>
                      ) : req.status === 'Pending' ? (
                        <button
                          type="button"
                          onClick={openWaModal}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Send className="h-3 w-3 text-emerald-brand" />
                          Send Reminder
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {req.completedAt ? formatDate(req.completedAt) : 'Done'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* SECTION 2: Monthly Activity Summary & Audit History */}
      <section className="space-y-5 border-t border-slate-200 pt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Inventory Update History
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Audit trail of previous and new stock values, update sources, and responsible
              administrators.
            </p>
          </div>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 focus:border-emerald-brand focus:outline-none"
          >
            <option value="All">All Update Sources</option>
            <option value="WhatsApp Stock Sheet">WhatsApp Stock Sheet</option>
            <option value="CSV Bulk Import">CSV Bulk Import</option>
            <option value="Manual Dashboard Edit">Manual Dashboard Edit</option>
          </select>
        </div>

        {/* Monthly Activity Summary Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4.5 w-4.5 text-emerald-brand" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              Monthly Activity Summary
            </h3>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {monthlySummary.map((item) => (
              <div
                key={item.month}
                className="rounded-xl border border-slate-100 bg-surface-subtle p-4"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{item.month}</span>
                  <span className="text-slate-500">
                    {item.updates} update{item.updates === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="mt-2 font-display text-2xl font-bold text-emerald-brand">
                  {item.items}
                  <span className="ml-1 text-xs font-medium text-slate-500">
                    medicines touched
                  </span>
                </p>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                  <div
                    className="h-full rounded-full bg-emerald-brand transition-all"
                    style={{ width: `${(item.items / maxItems) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Audit History List */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="divide-y divide-slate-100">
            {filteredAudits.map((upd) => {
              const isExpanded = expandedAuditId === upd.id;
              return (
                <div key={upd.id}>
                  <button
                    type="button"
                    onClick={() => setExpandedAuditId(isExpanded ? null : upd.id)}
                    className="flex w-full flex-col gap-2 px-5 py-4 text-left transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex rounded-full bg-mint-soft px-2.5 py-0.5 text-[11px] font-semibold text-emerald-brand">
                          {upd.source}
                        </span>
                        <span className="text-xs text-slate-500">
                          {formatDateTime(upd.updatedAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-slate-900">
                        {upd.notes}
                      </p>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-left sm:text-right">
                        <p className="text-xs font-bold text-slate-900">
                          {upd.medicinesUpdatedCount} medicine
                          {upd.medicinesUpdatedCount === 1 ? '' : 's'}
                        </p>
                        <p className="text-[11px] text-slate-500">{upd.adminName}</p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-slate-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-slate-400" />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3.5">
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[480px] text-left text-xs">
                          <thead className="text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
                            <tr>
                              <th className="pb-2">Medicine</th>
                              <th className="pb-2">Previous Stock</th>
                              <th className="pb-2">New Stock</th>
                              <th className="pb-2">Availability Transition</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200/70">
                            {upd.changes.map((ch, idx) => (
                              <tr key={`${upd.id}-${idx}`}>
                                <td className="py-2 font-medium text-slate-900">
                                  {ch.medicineName}
                                </td>
                                <td className="py-2 text-slate-600 tabular-nums">
                                  {ch.previousStock} units
                                </td>
                                <td className="py-2 font-semibold text-emerald-700 tabular-nums">
                                  {ch.newStock} units
                                </td>
                                <td className="py-2 text-slate-600">
                                  {ch.previousAvailability} →{' '}
                                  <strong className="text-slate-800">
                                    {ch.newAvailability}
                                  </strong>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modal: Prepare WhatsApp Update Request */}
      <Modal
        open={waModalOpen}
        onClose={() => setWaModalOpen(false)}
        title="Prepare WhatsApp Update Request"
        description="Generates a prefilled WhatsApp message requesting the pharmacy owner's latest stock sheet."
        size="lg"
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Owner WhatsApp Number
              </label>
              <input
                type="text"
                value={ownerPhone}
                onChange={(e) => setOwnerPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Schedule Label
              </label>
              <input
                type="text"
                value={weekLabel}
                onChange={(e) => setWeekLabel(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Prefilled WhatsApp Message
            </label>
            <textarea
              rows={7}
              value={waMessage}
              onChange={(e) => setWaMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-slate-800 focus:border-emerald-brand focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => void handleCopyMessage()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Message
            </button>
            <a
              href={buildWhatsAppUrl(ownerPhone, waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-mint-soft px-4 py-2 text-xs font-semibold text-emerald-brand hover:bg-emerald-100"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Open in WhatsApp
            </a>
            <button
              type="button"
              onClick={handleLogRequestSent}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-brand px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-brand-hover"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Log Request as Sent
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Simulated Received WhatsApp Sheet Review & Import */}
      <Modal
        open={Boolean(sheetReq)}
        onClose={() => setSheetReq(null)}
        title="Review & Import Submitted WhatsApp Sheet"
        description={`Simulated manual import for ${sheetReq?.fileName ?? ''}. Confirming updates live inventory and creates an audit log entry.`}
        size="lg"
      >
        {sheetReq?.simulatedChanges && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Medicine</th>
                    <th className="px-4 py-2.5">Current Stock</th>
                    <th className="px-4 py-2.5">Sheet Stock</th>
                    <th className="px-4 py-2.5">New Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sheetReq.simulatedChanges.map((item) => {
                    const current = medicines.find(
                      (m) => m.name.toLowerCase() === item.medicineName.toLowerCase()
                    );
                    const newStatus =
                      item.newStock <= 0
                        ? 'Out of Stock'
                        : item.newStock <= 15
                        ? 'Limited Stock'
                        : 'In Stock';
                    return (
                      <tr key={item.medicineName}>
                        <td className="px-4 py-2.5 font-semibold text-slate-900">
                          {item.medicineName}
                        </td>
                        <td className="px-4 py-2.5 text-slate-500 tabular-nums">
                          {current?.stockQuantity ?? '—'} units
                        </td>
                        <td className="px-4 py-2.5 font-bold text-emerald-700 tabular-nums">
                          {item.newStock} units
                        </td>
                        <td className="px-4 py-2.5 font-medium text-emerald-800">
                          {newStatus}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSheetReq(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSheetImport}
                className="rounded-xl bg-emerald-brand px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-brand-hover"
              >
                Apply {sheetReq.simulatedChanges.length} Updates to Live Portal
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
