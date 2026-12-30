import React, { useEffect, useState } from 'react';
import {
  Save,
  Upload,
  ShieldCheck,
  UserCheck,
  MapPin,
  Phone,
  Clock,
} from 'lucide-react';
import { usePharmacy } from '../../context/PharmacyContext';
import { useToast } from '../../context/ToastContext';

export function AdminProfilePage() {
  const { pharmacy, pharmacist, updatePharmacyAndPharmacist } = usePharmacy();
  const { showToast } = useToast();

  const [pharmForm, setPharmForm] = useState({
    name: '',
    tagline: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    pincode: '',
    phone: '',
    whatsapp: '',
    email: '',
    drugLicenceNo: '',
    licenceHolderName: '',
    licenceValidUntil: '',
    workingHoursWeekdays: '',
    workingHoursSunday: '',
    holidayNote: '',
    googleMapsUrl: '',
  });

  const [pharmaForm, setPharmaForm] = useState({
    name: '',
    qualifications: '',
    registrationNumber: '',
    councilName: '',
    photoUrl: '',
    bio: '',
  });

  useEffect(() => {
    if (pharmacy) {
      setPharmForm({
        name: pharmacy.name,
        tagline: pharmacy.tagline,
        addressLine1: pharmacy.addressLine1,
        addressLine2: pharmacy.addressLine2,
        city: pharmacy.city,
        state: pharmacy.state,
        pincode: pharmacy.pincode,
        phone: pharmacy.phone,
        whatsapp: pharmacy.whatsapp,
        email: pharmacy.email,
        drugLicenceNo: pharmacy.drugLicenceNo,
        licenceHolderName: pharmacy.licenceHolderName,
        licenceValidUntil: pharmacy.licenceValidUntil,
        workingHoursWeekdays: pharmacy.workingHoursWeekdays,
        workingHoursSunday: pharmacy.workingHoursSunday,
        holidayNote: pharmacy.holidayNote,
        googleMapsUrl: pharmacy.googleMapsUrl,
      });
    }
    if (pharmacist) {
      setPharmaForm({
        name: pharmacist.name,
        qualifications: pharmacist.qualifications,
        registrationNumber: pharmacist.registrationNumber,
        councilName: pharmacist.councilName,
        photoUrl: pharmacist.photoUrl,
        bio: pharmacist.bio,
      });
    }
  }, [pharmacy, pharmacist]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast({
        type: 'error',
        title: 'File too large',
        description: 'Please upload a photo under 2 MB.',
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setPharmaForm((prev) => ({ ...prev, photoUrl: String(reader.result ?? '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pharmForm.name.trim() || !pharmForm.drugLicenceNo.trim() || !pharmaForm.name.trim()) {
      showToast({
        type: 'error',
        title: 'Missing required details',
        description: 'Pharmacy name, drug licence number, and pharmacist name are required.',
      });
      return;
    }
    updatePharmacyAndPharmacist(pharmForm, pharmaForm);
    showToast({
      type: 'success',
      title: 'Profile updated',
      description: 'Public website credentials and footer now reflect your changes.',
    });
  };

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Editable Form */}
      <form onSubmit={handleSubmit} className="space-y-6 xl:col-span-8">
        {/* Pharmacy Details */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-soft text-emerald-brand">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Pharmacy &amp; Licence Details
              </h2>
              <p className="text-xs text-slate-500">
                Displayed publicly on the homepage, footer, and printable QR poster.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pharmacy Name *
              </label>
              <input
                type="text"
                required
                value={pharmForm.name}
                onChange={(e) => setPharmForm({ ...pharmForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tagline
              </label>
              <input
                type="text"
                value={pharmForm.tagline}
                onChange={(e) => setPharmForm({ ...pharmForm, tagline: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Drug Licence Number *
              </label>
              <input
                type="text"
                required
                value={pharmForm.drugLicenceNo}
                onChange={(e) =>
                  setPharmForm({ ...pharmForm, drugLicenceNo: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Licence Holder Name
              </label>
              <input
                type="text"
                value={pharmForm.licenceHolderName}
                onChange={(e) =>
                  setPharmForm({ ...pharmForm, licenceHolderName: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Licence Valid Until
              </label>
              <input
                type="text"
                value={pharmForm.licenceValidUntil}
                onChange={(e) =>
                  setPharmForm({ ...pharmForm, licenceValidUntil: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Address Line 1
              </label>
              <input
                type="text"
                value={pharmForm.addressLine1}
                onChange={(e) =>
                  setPharmForm({ ...pharmForm, addressLine1: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Address Line 2
              </label>
              <input
                type="text"
                value={pharmForm.addressLine2}
                onChange={(e) =>
                  setPharmForm({ ...pharmForm, addressLine2: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                City
              </label>
              <input
                type="text"
                value={pharmForm.city}
                onChange={(e) => setPharmForm({ ...pharmForm, city: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  State
                </label>
                <input
                  type="text"
                  value={pharmForm.state}
                  onChange={(e) => setPharmForm({ ...pharmForm, state: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  PIN Code
                </label>
                <input
                  type="text"
                  value={pharmForm.pincode}
                  onChange={(e) => setPharmForm({ ...pharmForm, pincode: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Phone Number
              </label>
              <input
                type="text"
                value={pharmForm.phone}
                onChange={(e) => setPharmForm({ ...pharmForm, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={pharmForm.whatsapp}
                onChange={(e) => setPharmForm({ ...pharmForm, whatsapp: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Weekday Working Hours
              </label>
              <input
                type="text"
                value={pharmForm.workingHoursWeekdays}
                onChange={(e) =>
                  setPharmForm({ ...pharmForm, workingHoursWeekdays: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Sunday Working Hours
              </label>
              <input
                type="text"
                value={pharmForm.workingHoursSunday}
                onChange={(e) =>
                  setPharmForm({ ...pharmForm, workingHoursSunday: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Google Maps Link
              </label>
              <input
                type="url"
                value={pharmForm.googleMapsUrl}
                onChange={(e) =>
                  setPharmForm({ ...pharmForm, googleMapsUrl: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* Registered Pharmacist Section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint-soft text-emerald-brand">
              <UserCheck className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                Registered Pharmacist Profile
              </h2>
              <p className="text-xs text-slate-500">
                Keep registration credentials and photograph up to date.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pharmacist Name *
              </label>
              <input
                type="text"
                required
                value={pharmaForm.name}
                onChange={(e) => setPharmaForm({ ...pharmaForm, name: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Registration Number *
              </label>
              <input
                type="text"
                required
                value={pharmaForm.registrationNumber}
                onChange={(e) =>
                  setPharmaForm({ ...pharmaForm, registrationNumber: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Qualifications
              </label>
              <input
                type="text"
                value={pharmaForm.qualifications}
                onChange={(e) =>
                  setPharmaForm({ ...pharmaForm, qualifications: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Council Name
              </label>
              <input
                type="text"
                value={pharmaForm.councilName}
                onChange={(e) =>
                  setPharmaForm({ ...pharmaForm, councilName: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pharmacist Photograph (Upload or URL)
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={pharmaForm.photoUrl}
                  onChange={(e) =>
                    setPharmaForm({ ...pharmaForm, photoUrl: e.target.value })
                  }
                  placeholder="/images/pharmacist-portrait.jpg"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                  <Upload className="h-3.5 w-3.5" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Short Bio
              </label>
              <textarea
                rows={3}
                value={pharmaForm.bio}
                onChange={(e) => setPharmaForm({ ...pharmaForm, bio: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-emerald-brand focus:ring-2 focus:ring-emerald-100 focus:outline-none"
              />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-brand px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-brand-hover"
          >
            <Save className="h-4 w-4" />
            Save Pharmacy Profile
          </button>
        </div>
      </form>

      {/* Live Sticky Public Card Preview */}
      <aside className="xl:col-span-4">
        <div className="sticky top-24 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <p className="text-[11px] font-semibold tracking-wider text-emerald-brand uppercase">
              Live Public Preview
            </p>
            <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
              {pharmForm.name || 'Pharmacy Name'}
            </h3>
            <p className="text-xs font-medium text-emerald-700">
              {pharmForm.tagline}
            </p>

            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-brand" />
                <span>
                  {pharmForm.addressLine1}, {pharmForm.addressLine2}, {pharmForm.city},{' '}
                  {pharmForm.state} – {pharmForm.pincode}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-brand" />
                <span>{pharmForm.phone}</span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-brand" />
                <span>
                  {pharmForm.workingHoursWeekdays}
                  <br />
                  {pharmForm.workingHoursSunday}
                </span>
              </p>
            </div>

            <div className="mt-4 rounded-xl border border-slate-100 bg-surface-subtle p-3">
              <p className="text-[10px] font-medium text-slate-500">Drug Licence No.</p>
              <p className="mt-0.5 font-mono text-xs font-semibold text-emerald-brand">
                {pharmForm.drugLicenceNo}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                Holder: {pharmForm.licenceHolderName}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4">
              <img
                src={pharmaForm.photoUrl || '/images/pharmacist-portrait.jpg'}
                alt="Pharmacist preview"
                className="h-14 w-14 rounded-xl border border-slate-200 object-cover object-top"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {pharmaForm.name}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {pharmaForm.qualifications}
                </p>
                <p className="font-mono text-[11px] font-semibold text-emerald-brand">
                  {pharmaForm.registrationNumber}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
