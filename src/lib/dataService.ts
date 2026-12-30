import { SEED_STATE } from '../data/seedData';
import { DATA_MODE, supabase } from './supabaseClient';
import type {
  AdminUser,
  AvailabilityStatus,
  DemoStoreState,
  Medicine,
  PublicMedicine,
} from '../types/pharmacy';

const STORAGE_KEY = 'medicare_demo_state_v1';
const AUTH_STORAGE_KEY = 'medicare_demo_auth_v1';

export function deriveAvailability(stockQuantity: number): AvailabilityStatus {
  if (stockQuantity <= 0) return 'Out of Stock';
  if (stockQuantity <= 15) return 'Limited Stock';
  return 'In Stock';
}

export function toPublicMedicine(medicine: Medicine): PublicMedicine {
  const { stockQuantity: _internalStock, ...publicFields } = medicine;
  return publicFields;
}

export function cloneSeedState(): DemoStoreState {
  return JSON.parse(JSON.stringify(SEED_STATE)) as DemoStoreState;
}

export interface PharmacyDataService {
  mode: 'demo' | 'supabase';
  loadState(): Promise<DemoStoreState>;
  saveState(state: DemoStoreState): Promise<void>;
  resetState(): Promise<DemoStoreState>;
  loadAuthUser(): AdminUser | null;
  saveAuthUser(user: AdminUser | null): void;
}

export const localDemoDataService: PharmacyDataService = {
  mode: 'demo',

  async loadState(): Promise<DemoStoreState> {
    // Brief async boundary simulates real API fetch without delaying UX
    await new Promise((resolve) => setTimeout(resolve, 180));
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = cloneSeedState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw) as Partial<DemoStoreState>;
      if (
        !parsed.pharmacy ||
        !parsed.pharmacist ||
        !Array.isArray(parsed.medicines) ||
        !Array.isArray(parsed.inventoryUpdates) ||
        !Array.isArray(parsed.whatsappRequests)
      ) {
        const fresh = cloneSeedState();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      return parsed as DemoStoreState;
    } catch {
      return cloneSeedState();
    }
  },

  async saveState(state: DemoStoreState): Promise<void> {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully in demo environments
    }
  },

  async resetState(): Promise<DemoStoreState> {
    const fresh = cloneSeedState();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  },

  loadAuthUser(): AdminUser | null {
    try {
      const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AdminUser) : null;
    } catch {
      return null;
    }
  },

  saveAuthUser(user: AdminUser | null): void {
    try {
      if (user) {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  },
};

/**
 * Supabase production adapter placeholder wired cleanly to the client when env vars exist.
 * Falls back safely to localDemoDataService if tables are empty or unseeded.
 */
export const supabaseDataService: PharmacyDataService = {
  ...localDemoDataService,
  mode: 'supabase',

  async loadState(): Promise<DemoStoreState> {
    if (!supabase) return localDemoDataService.loadState();

    try {
      const [pharmRes, pharmacistRes, medRes, updatesRes] = await Promise.all([
        supabase.from('pharmacies').select('*').limit(1).maybeSingle(),
        supabase.from('pharmacists').select('*').limit(1).maybeSingle(),
        supabase.from('public_medicines').select('*').order('name'),
        supabase.from('inventory_updates').select('*').order('updated_at', { ascending: false }),
      ]);

      if (pharmRes.error || !pharmRes.data) {
        return localDemoDataService.loadState();
      }

      const fallback = cloneSeedState();
      return {
        pharmacy: {
          ...fallback.pharmacy,
          id: pharmRes.data.id,
          name: pharmRes.data.name,
          tagline: pharmRes.data.tagline,
          addressLine1: pharmRes.data.address_line_1,
          addressLine2: pharmRes.data.address_line_2 ?? '',
          city: pharmRes.data.city,
          state: pharmRes.data.state,
          pincode: pharmRes.data.pincode,
          phone: pharmRes.data.phone,
          whatsapp: pharmRes.data.whatsapp,
          email: pharmRes.data.email,
          drugLicenceNo: pharmRes.data.drug_licence_no,
          licenceHolderName: pharmRes.data.licence_holder_name,
          licenceValidUntil: pharmRes.data.licence_valid_until,
          workingHoursWeekdays: pharmRes.data.working_hours_weekdays,
          workingHoursSunday: pharmRes.data.working_hours_sunday,
          holidayNote: pharmRes.data.holiday_note ?? '',
          googleMapsUrl: pharmRes.data.google_maps_url ?? fallback.pharmacy.googleMapsUrl,
          googleMapsEmbedUrl:
            pharmRes.data.google_maps_embed_url ?? fallback.pharmacy.googleMapsEmbedUrl,
          updatedAt: pharmRes.data.updated_at,
        },
        pharmacist: pharmacistRes.data
          ? {
              ...fallback.pharmacist,
              id: pharmacistRes.data.id,
              pharmacyId: pharmacistRes.data.pharmacy_id,
              name: pharmacistRes.data.name,
              qualifications: pharmacistRes.data.qualifications,
              registrationNumber: pharmacistRes.data.registration_number,
              councilName: pharmacistRes.data.council_name,
              photoUrl: pharmacistRes.data.photo_url ?? fallback.pharmacist.photoUrl,
              bio: pharmacistRes.data.bio ?? '',
              updatedAt: pharmacistRes.data.updated_at,
            }
          : fallback.pharmacist,
        medicines: Array.isArray(medRes.data) && medRes.data.length > 0
          ? medRes.data.map((m) => ({
              id: m.id,
              pharmacyId: m.pharmacy_id,
              name: m.name,
              brandName: m.brand_name,
              genericName: m.generic_name,
              manufacturer: m.manufacturer,
              category: m.category,
              stockQuantity: m.stock_quantity ?? (m.availability === 'Out of Stock' ? 0 : m.availability === 'Limited Stock' ? 10 : 50),
              availability: m.availability,
              priceMrp: Number(m.price_mrp ?? 0),
              showPrice: Boolean(m.show_price),
              packSize: m.pack_size ?? '1 Pack',
              dosageForm: m.dosage_form ?? undefined,
              lastUpdated: m.last_updated,
            }))
          : fallback.medicines,
        inventoryUpdates: Array.isArray(updatesRes.data) && updatesRes.data.length > 0
          ? updatesRes.data.map((u) => ({
              id: u.id,
              pharmacyId: u.pharmacy_id,
              updatedAt: u.updated_at,
              medicinesUpdatedCount: u.medicines_updated_count,
              changes: u.changes ?? [],
              source: u.source,
              adminName: u.admin_name,
              notes: u.notes ?? '',
            }))
          : fallback.inventoryUpdates,
        whatsappRequests: fallback.whatsappRequests,
      };
    } catch {
      return localDemoDataService.loadState();
    }
  },
};

export function getDataService(): PharmacyDataService {
  return DATA_MODE === 'supabase' ? supabaseDataService : localDemoDataService;
}
