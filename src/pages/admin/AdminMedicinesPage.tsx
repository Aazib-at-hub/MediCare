import React, { useMemo, useRef, useState } from 'react';
import {
  Plus,
  Search,
  Upload,
  Download,
  Pencil,
  Trash2,
  Minus,
  Check,
  FileSpreadsheet,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';
import {
  downloadCsvTemplate,
  exportMedicinesToCsv,
  parseInventoryCsv,
  SAMPLE_PHARMACY_STOCK_CSV,
  type ParsedCsvRow,
} from '../../lib/csv';
import { formatCurrencyInr, formatDate } from '../../lib/format';
import {
  AVAILABILITY_STATUSES,
  MEDICINE_CATEGORIES,
  type Medicine,
  type MedicineCategory,
  type MedicineFormValues,
} from '../../types/pharmacy';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { DosageFormVisual } from '../../components/ui/DosageFormVisual';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import {
  DOSAGE_FORMS,
  getDosageFormLabel,
  inferDosageForm,
  resolveMedicineDosageForm,
} from '../../lib/dosageForm';

const emptyForm: MedicineFormValues = {
  name: '',
  brandName: '',
  genericName: '',
  manufacturer: '',
  category: 'Pain Relief',
  stockQuantity: 25,
  priceMrp: 0,
  showPrice: true,
  packSize: 'Strip of 10 tablets',
  dosageForm: 'tablet-strip',
};

export function AdminMedicinesPage() {
  const {
    medicines,
    addMedicine,
    updateMedicine,
    updateStockQuantity,
    deleteMedicine,
    bulkImportMedicines,
  } = usePharmacy();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Add/Edit Modal
  const [formOpen, setFormOpen] = useState(false);
  const [manualVisualSelected, setManualVisualSelected] = useState(false);
  const [editingMed, setEditingMed] = useState<Medicine | null>(null);
  const [form, setForm] = useState<MedicineFormValues>(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState<Medicine | null>(null);

  // Inline stock editing map
  const [draftStock, setDraftStock] = useState<Record<string, string>>({});

  // CSV Import Modal
  const [csvOpen, setCsvOpen] = useState(false);
  const [csvText, setCsvText] = useState('');
  const [csvPreview, setCsvPreview] = useState<ParsedCsvRow[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines
      .filter((med) => {
        if (availabilityFilter !== 'All' && med.availability !== availabilityFilter) {
          return false;
        }
        if (categoryFilter !== 'All' && med.category !== categoryFilter) {
          return false;
        }
        if (!q) return true;
        return (
          med.name.toLowerCase().includes(q) ||
          med.brandName.toLowerCase().includes(q) ||
          med.genericName.toLowerCase().includes(q) ||
          med.manufacturer.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [medicines, query, availabilityFilter, categoryFilter]);

  const openAddModal = () => {
    setEditingMed(null);
    setForm(emptyForm);
    setManualVisualSelected(false);
    setFormErrors({});
    setFormOpen(true);
  };

  const openEditModal = (med: Medicine) => {
    setEditingMed(med);
    setManualVisualSelected(Boolean(med.dosageForm));
    setForm({
      name: med.name,
      brandName: med.brandName,
      genericName: med.genericName,
      manufacturer: med.manufacturer,
      category: med.category,
      stockQuantity: med.stockQuantity,
      priceMrp: med.priceMrp,
      showPrice: med.showPrice,
      packSize: med.packSize,
      dosageForm: resolveMedicineDosageForm(med),
    });
    setFormErrors({});
    setFormOpen(true);
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!form.name.trim()) errors.name = 'Medicine name is required.';
    if (!form.brandName.trim()) errors.brandName = 'Brand name is required.';
    if (!form.genericName.trim()) errors.genericName = 'Generic name is required.';
    if (!form.manufacturer.trim()) errors.manufacturer = 'Manufacturer is required.';
    if (!Number.isFinite(form.stockQuantity) || form.stockQuantity < 0) {
      errors.stockQuantity = 'Enter a non-negative stock quantity.';
    }
    if (!Number.isFinite(form.priceMrp) || form.priceMrp < 0) {
      errors.priceMrp = 'Enter a valid MRP amount.';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const cleanedPackSize = form.packSize.trim() || '1 Pack';
    const cleanedName = form.name.trim();
    const resolvedForm =
      form.dosageForm ?? inferDosageForm(cleanedPackSize, cleanedName, form.category);

    const cleaned: MedicineFormValues = {
      ...form,
      name: cleanedName,
      brandName: form.brandName.trim(),
      genericName: form.genericName.trim(),
      manufacturer: form.manufacturer.trim(),
      packSize: cleanedPackSize,
      dosageForm: resolvedForm,
      stockQuantity: Math.round(form.stockQuantity),
      priceMrp: Math.round(form.priceMrp * 100) / 100,
    };

    if (editingMed) {
      updateMedicine(editingMed.id, cleaned);
      showToast({
        type: 'success',
        title: 'Medicine updated',
        description: `${cleaned.name} saved and logged in update history.`,
      });
    } else {
      addMedicine(cleaned);
      showToast({
        type: 'success',
        title: 'Medicine added',
        description: `${cleaned.name} is now live on the public availability portal.`,
      });
    }
    setFormOpen(false);
  };

  const handleQuickStep = (med: Medicine, delta: number) => {
    const next = Math.max(0, med.stockQuantity + delta);
    if (next === med.stockQuantity) return;
    updateStockQuantity(med.id, next);
    setDraftStock((prev) => {
      const copy = { ...prev };
      delete copy[med.id];
      return copy;
    });
    showToast({
      type: 'success',
      title: 'Stock updated',
      description: `${med.name}: ${med.stockQuantity} → ${next} units.`,
    });
  };

  const handleSaveDraftStock = (med: Medicine) => {
    const raw = draftStock[med.id];
    if (raw === undefined) return;
    const parsed = parseInt(raw, 10);
    if (!Number.isFinite(parsed) || parsed < 0) {
      showToast({
        type: 'error',
        title: 'Invalid stock quantity',
        description: 'Please enter a non-negative whole number.',
      });
      return;
    }
    if (parsed !== med.stockQuantity) {
      updateStockQuantity(med.id, parsed);
      showToast({
        type: 'success',
        title: 'Stock updated',
        description: `${med.name}: ${med.stockQuantity} → ${parsed} units.`,
      });
    }
    setDraftStock((prev) => {
      const copy = { ...prev };
      delete copy[med.id];
      return copy;
    });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteMedicine(deleteTarget.id);
    showToast({
      type: 'info',
      title: 'Medicine removed',
      description: `${deleteTarget.name} was deleted from inventory.`,
    });
    setDeleteTarget(null);
  };

  const handleExportCsv = () => {
    exportMedicinesToCsv(medicines);
    showToast({
      type: 'success',
      title: 'CSV exported',
      description: `Downloaded ${medicines.length} medicine records.`,
    });
  };

  const handleCsvInputChange = (text: string) => {
    setCsvText(text);
    setCsvPreview(parseInventoryCsv(text, medicines));
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      handleCsvInputChange(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleLoadSampleCsv = () => {
    handleCsvInputChange(SAMPLE_PHARMACY_STOCK_CSV);
  };

  const handleApplyCsvImport = () => {
    const valid = csvPreview.filter((r) => r.action !== 'error');
    if (valid.length === 0) return;
    const result = bulkImportMedicines(
      valid,
      'CSV Bulk Import',
      `Bulk CSV import: ${valid.length} medicine record(s) processed.`
    );
    showToast({
      type: 'success',
      title: 'Bulk import complete',
      description: `${result.created} added, ${result.updated} updated and published.`,
    });
    setCsvOpen(false);
    setCsvText('');
    setCsvPreview([]);
  };

  const csvStats = useMemo(() => {
    return {
      create: csvPreview.filter((r) => r.action === 'create').length,
      update: csvPreview.filter((r) => r.action === 'update').length,
      error: csvPreview.filter((r) => r.action === 'error').length,
    };
  }, [csvPreview]);

  return (
    <div className="space-y-5">
      {/* Action Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-600">
            Manage medicine records, stock counts, and public price visibility. Internal
            stock quantities are never shown publicly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setCsvOpen(true);
              if (!csvText) {
                handleCsvInputChange('');
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5 text-emerald-brand" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5 text-emerald-brand" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-brand px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-brand-hover"
          >
            <Plus className="h-4 w-4" />
            Add Medicine
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, brand, generic, or manufacturer..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-4 pl-10 text-sm focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {MEDICINE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={availabilityFilter}
              onChange={(e) => setAvailabilityFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm focus:border-emerald-brand focus:bg-white focus:ring-2 focus:ring-emerald-100 focus:outline-none"
            >
              <option value="All">All Availability</option>
              {AVAILABILITY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="mt-2.5 text-xs text-slate-500">
          Showing <strong className="text-slate-800">{filtered.length}</strong> of{' '}
          {medicines.length} records
        </p>
      </div>

      {/* Desktop Management Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <th className="px-4 py-3.5">Medicine / Brand</th>
                <th className="px-3 py-3.5">Generic Name</th>
                <th className="px-3 py-3.5">Manufacturer</th>
                <th className="px-3 py-3.5">Category</th>
                <th className="px-3 py-3.5">Stock Quantity</th>
                <th className="px-3 py-3.5">Availability</th>
                <th className="px-3 py-3.5">Last Updated</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((med) => {
                const isDirty =
                  draftStock[med.id] !== undefined &&
                  draftStock[med.id] !== String(med.stockQuantity);
                return (
                  <tr key={med.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 align-middle">
                      <div className="flex items-center gap-3">
                        <DosageFormVisual
                          form={resolveMedicineDosageForm(med)}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">{med.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {med.brandName} • {formatCurrencyInr(med.priceMrp)}{' '}
                            <span
                              className={
                                med.showPrice ? 'text-emerald-700' : 'text-slate-400'
                              }
                            >
                              ({med.showPrice ? 'Public MRP' : 'Hidden'})
                            </span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[190px] px-3 py-3 align-middle text-slate-700">
                      {med.genericName}
                    </td>
                    <td className="px-3 py-3 align-middle text-slate-600">
                      {med.manufacturer}
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <span className="inline-flex rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 whitespace-nowrap">
                        {med.category}
                      </span>
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                        <button
                          type="button"
                          onClick={() => handleQuickStep(med, -5)}
                          className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-900"
                          title="Decrease stock by 5"
                          aria-label={`Decrease stock for ${med.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="number"
                          min={0}
                          value={draftStock[med.id] ?? String(med.stockQuantity)}
                          onChange={(e) =>
                            setDraftStock((prev) => ({
                              ...prev,
                              [med.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveDraftStock(med);
                          }}
                          className="w-14 rounded-lg border border-transparent bg-white px-1.5 py-1 text-center text-xs font-bold text-slate-900 tabular-nums focus:border-emerald-brand focus:outline-none"
                          aria-label={`Stock quantity for ${med.name}`}
                        />
                        <button
                          type="button"
                          onClick={() => handleQuickStep(med, 5)}
                          className="rounded-lg p-1 text-slate-500 hover:bg-white hover:text-slate-900"
                          title="Increase stock by 5"
                          aria-label={`Increase stock for ${med.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        {isDirty && (
                          <button
                            type="button"
                            onClick={() => handleSaveDraftStock(med)}
                            className="rounded-lg bg-emerald-brand p-1 text-white hover:bg-emerald-brand-hover"
                            title="Save stock quantity"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-3 align-middle">
                      <AvailabilityBadge status={med.availability} compact />
                    </td>
                    <td className="px-3 py-3 align-middle text-slate-500 whitespace-nowrap">
                      {formatDate(med.lastUpdated)}
                    </td>
                    <td className="px-4 py-3 text-right align-middle whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(med)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-brand"
                          title="Edit medicine"
                          aria-label={`Edit ${med.name}`}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(med)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete medicine"
                          aria-label={`Delete ${med.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile & Tablet Cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:hidden">
        {filtered.map((med) => (
          <div
            key={med.id}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-start gap-2.5">
                <DosageFormVisual form={resolveMedicineDosageForm(med)} size="sm" />
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {med.name}
                  </h3>
                  <p className="text-xs text-slate-500">{med.genericName}</p>
                </div>
              </div>
              <AvailabilityBadge status={med.availability} compact />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
              <span>{med.category}</span>
              <span>
                Stock: <strong className="text-slate-900">{med.stockQuantity}</strong>
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                <button
                  type="button"
                  onClick={() => handleQuickStep(med, -5)}
                  className="rounded p-1.5 text-slate-600 hover:bg-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="px-2 text-xs font-bold tabular-nums">
                  {med.stockQuantity}
                </span>
                <button
                  type="button"
                  onClick={() => handleQuickStep(med, 5)}
                  className="rounded p-1.5 text-slate-600 hover:bg-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openEditModal(med)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(med)}
                  className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-600"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Medicine Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingMed ? 'Edit Medicine Record' : 'Add New Medicine'}
        description="Availability status updates automatically from stock quantity (0 = Out of Stock, 1–15 = Limited, 16+ = In Stock)."
        size="lg"
      >
        <form onSubmit={handleSaveForm} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Medicine Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => {
                  const nextName = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: nextName,
                    dosageForm: manualVisualSelected
                      ? prev.dosageForm
                      : inferDosageForm(prev.packSize, nextName, prev.category),
                  }));
                }}
                placeholder="e.g., Dolo 650 Tablet"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
              {formErrors.name && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.name}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Brand Name *
              </label>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                placeholder="e.g., Dolo"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
              {formErrors.brandName && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.brandName}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Generic Name / Composition *
              </label>
              <input
                type="text"
                value={form.genericName}
                onChange={(e) => setForm({ ...form, genericName: e.target.value })}
                placeholder="e.g., Paracetamol 650mg"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
              {formErrors.genericName && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.genericName}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Manufacturer *
              </label>
              <input
                type="text"
                value={form.manufacturer}
                onChange={(e) => setForm({ ...form, manufacturer: e.target.value })}
                placeholder="e.g., Micro Labs Ltd."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
              {formErrors.manufacturer && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.manufacturer}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as MedicineCategory })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              >
                {MEDICINE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Stock Quantity (Private Admin Field) *
              </label>
              <input
                type="number"
                min={0}
                value={form.stockQuantity}
                onChange={(e) =>
                  setForm({ ...form, stockQuantity: Number(e.target.value) })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
              {formErrors.stockQuantity && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.stockQuantity}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pack Size
              </label>
              <input
                type="text"
                value={form.packSize}
                onChange={(e) => {
                  const nextPackSize = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    packSize: nextPackSize,
                    dosageForm: manualVisualSelected
                      ? prev.dosageForm
                      : inferDosageForm(nextPackSize, prev.name, prev.category),
                  }));
                }}
                placeholder="e.g., Strip of 15 tablets"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                MRP (INR) *
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={form.priceMrp}
                onChange={(e) => setForm({ ...form, priceMrp: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
              {formErrors.priceMrp && (
                <p className="mt-1 text-xs text-rose-600">{formErrors.priceMrp}</p>
              )}
            </div>

            <div className="flex items-end pb-1">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={form.showPrice}
                  onChange={(e) => setForm({ ...form, showPrice: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-brand focus:ring-emerald-brand"
                />
                Authorised for public price display
              </label>
            </div>

            <div className="sm:col-span-2 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Pack / Dosage-Form Visual
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Auto-selected:{' '}
                    <span className="font-semibold text-emerald-brand">
                      {getDosageFormLabel(
                        form.dosageForm ??
                          inferDosageForm(form.packSize, form.name, form.category)
                      )}
                    </span>
                    {manualVisualSelected ? ' (manual override)' : ' (from pack size)'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setManualVisualSelected(false);
                    setForm((prev) => ({
                      ...prev,
                      dosageForm: inferDosageForm(
                        prev.packSize,
                        prev.name,
                        prev.category
                      ),
                    }));
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition-colors hover:border-emerald-brand/40 hover:text-emerald-brand"
                >
                  Auto-detect
                </button>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {DOSAGE_FORMS.map((option) => {
                  const selected =
                    (form.dosageForm ??
                      inferDosageForm(form.packSize, form.name, form.category)) ===
                    option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setManualVisualSelected(true);
                        setForm((prev) => ({ ...prev, dosageForm: option.id }));
                      }}
                      title={option.hint}
                      className={`btn-tactile flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-colors ${
                        selected
                          ? 'border-emerald-brand bg-mint-soft ring-1 ring-emerald-brand/30'
                          : 'border-slate-200 bg-white hover:border-emerald-brand/30 hover:bg-slate-50'
                      }`}
                    >
                      <DosageFormVisual
                        form={option.id}
                        size="lg"
                        active={selected}
                        showTooltip={false}
                      />
                      <span
                        className={`text-[11px] font-semibold leading-tight ${
                          selected ? 'text-emerald-brand' : 'text-slate-700'
                        }`}
                      >
                        {option.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-brand px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-brand-hover"
            >
              {editingMed ? 'Save Changes' : 'Add Medicine'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk CSV Import Modal */}
      <Modal
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        title="Bulk Import Medicines via CSV"
        description="Upload a pharmacy stock spreadsheet (.csv), load the demo sample sheet, or paste rows to preview validation before applying."
        size="xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Upload className="h-3.5 w-3.5" />
              Choose CSV File
            </button>
            <button
              type="button"
              onClick={handleLoadSampleCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-mint-soft px-3.5 py-2 text-xs font-semibold text-emerald-brand hover:bg-emerald-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Load Sample Stock Sheet
            </button>
            <button
              type="button"
              onClick={downloadCsvTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Download Template
            </button>
          </div>

          <textarea
            rows={5}
            value={csvText}
            onChange={(e) => handleCsvInputChange(e.target.value)}
            placeholder="Paste CSV content here..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] leading-relaxed text-slate-800 focus:border-emerald-brand focus:bg-white focus:outline-none"
          />

          {csvPreview.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {csvStats.create} New
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-1 font-semibold text-sky-800">
                  {csvStats.update} Updates
                </span>
                {csvStats.error > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 font-semibold text-rose-700">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {csvStats.error} Errors (skipped)
                  </span>
                )}
              </div>

              <div className="max-h-56 overflow-auto rounded-xl border border-slate-200">
                <table className="w-full border-collapse text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50 text-[11px] text-slate-500">
                    <tr>
                      <th className="px-3 py-2">Row</th>
                      <th className="px-3 py-2">Status</th>
                      <th className="px-3 py-2">Medicine</th>
                      <th className="px-3 py-2">Details / Error</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {csvPreview.map((row) => (
                      <tr key={row.rowNumber}>
                        <td className="px-3 py-2 text-slate-500">#{row.rowNumber}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              row.action === 'create'
                                ? 'bg-emerald-50 text-emerald-800'
                                : row.action === 'update'
                                ? 'bg-sky-50 text-sky-800'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {row.action}
                          </span>
                        </td>
                        <td className="px-3 py-2 font-medium text-slate-900">
                          {row.rawName}
                        </td>
                        <td className="px-3 py-2 text-slate-600">
                          {row.error
                            ? row.error
                            : row.action === 'update'
                            ? `Stock: ${row.previousStock} → ${row.data?.stockQuantity} (${row.data?.category})`
                            : `New stock: ${row.data?.stockQuantity} • ${row.data?.category}`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setCsvOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={csvStats.create + csvStats.update === 0}
              onClick={handleApplyCsvImport}
              className="rounded-xl bg-emerald-brand px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
            >
              Import {csvStats.create + csvStats.update} Valid Record
              {csvStats.create + csvStats.update === 1 ? '' : 's'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Medicine Record?"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name ?? ''}" from MediCare Pharmacy's inventory? This action will be recorded in update history.`}
        confirmLabel="Delete Medicine"
      />
    </div>
  );
}
