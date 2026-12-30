import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { DEMO_ADMIN_CREDENTIALS, PHARMACY_ID } from '../data/seedData';
import type { ParsedCsvRow } from '../lib/csv';
import {
  deriveAvailability,
  getDataService,
  toPublicMedicine,
} from '../lib/dataService';
import { DATA_MODE, supabase } from '../lib/supabaseClient';
import type {
  AdminUser,
  DemoStoreState,
  InventoryUpdateRecord,
  Medicine,
  MedicineFormValues,
  PharmacistProfile,
  PharmacyProfile,
  PublicMedicine,
  StockChangeItem,
  UpdateSource,
  WhatsAppUpdateRequest,
} from '../types/pharmacy';

interface PharmacyContextValue {
  pharmacy: PharmacyProfile | null;
  pharmacist: PharmacistProfile | null;
  medicines: Medicine[];
  publicMedicines: PublicMedicine[];
  inventoryUpdates: InventoryUpdateRecord[];
  whatsappRequests: WhatsAppUpdateRequest[];
  lastInventoryUpdateAt: string | null;
  authUser: AdminUser | null;
  isLoading: boolean;
  error: string | null;
  dataMode: 'demo' | 'supabase';
  retryLoad: () => Promise<void>;
  simulateRefresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  addMedicine: (values: MedicineFormValues, source?: UpdateSource) => void;
  updateMedicine: (
    id: string,
    values: MedicineFormValues,
    source?: UpdateSource
  ) => void;
  updateStockQuantity: (
    id: string,
    newStock: number,
    source?: UpdateSource,
    note?: string
  ) => void;
  deleteMedicine: (id: string) => void;
  bulkImportMedicines: (
    rows: ParsedCsvRow[],
    source?: UpdateSource,
    note?: string
  ) => { created: number; updated: number };
  updatePharmacyAndPharmacist: (
    pharmacyPatch: Partial<PharmacyProfile>,
    pharmacistPatch: Partial<PharmacistProfile>
  ) => void;
  createWhatsAppRequest: (weekLabel: string, summaryNote: string) => WhatsAppUpdateRequest;
  applySimulatedWhatsAppSheet: (requestId: string) => { updatedCount: number };
  resetDemoData: () => Promise<void>;
}

const PharmacyContext = createContext<PharmacyContextValue | undefined>(undefined);

export function PharmacyProvider({ children }: { children: React.ReactNode }) {
  const dataService = useMemo(() => getDataService(), []);
  const [store, setStore] = useState<DemoStoreState | null>(null);
  const [authUser, setAuthUser] = useState<AdminUser | null>(() =>
    dataService.loadAuthUser()
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const loaded = await dataService.loadState();
      setStore(loaded);
    } catch {
      setError('Unable to load pharmacy records. Please retry.');
    } finally {
      setIsLoading(false);
    }
  }, [dataService]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const persistStore = useCallback(
    (updater: (prev: DemoStoreState) => DemoStoreState) => {
      setStore((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        void dataService.saveState(next);
        return next;
      });
    },
    [dataService]
  );

  const simulateRefresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 420));
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const trimmedEmail = email.trim().toLowerCase();
      if (!trimmedEmail || !password) {
        return { ok: false, error: 'Please enter both email and password.' };
      }

      if (DATA_MODE === 'supabase' && supabase) {
        const { data, error: authErr } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });
        if (authErr || !data.user) {
          return {
            ok: false,
            error: authErr?.message || 'Invalid credentials.',
          };
        }
        const user: AdminUser = {
          id: data.user.id,
          email: data.user.email ?? trimmedEmail,
          name: data.user.user_metadata?.name ?? 'Pharmacy Admin',
          role: 'Owner',
        };
        setAuthUser(user);
        dataService.saveAuthUser(user);
        return { ok: true };
      }

      if (
        trimmedEmail === DEMO_ADMIN_CREDENTIALS.email.toLowerCase() &&
        password === DEMO_ADMIN_CREDENTIALS.password
      ) {
        const user: AdminUser = {
          id: 'admin-demo-001',
          email: DEMO_ADMIN_CREDENTIALS.email,
          name: DEMO_ADMIN_CREDENTIALS.name,
          role: DEMO_ADMIN_CREDENTIALS.role,
        };
        setAuthUser(user);
        dataService.saveAuthUser(user);
        return { ok: true };
      }

      return {
        ok: false,
        error:
          'Invalid demo credentials. Use admin@medicare-lucknow.demo and Medicare@2026.',
      };
    },
    [dataService]
  );

  const logout = useCallback(async () => {
    if (DATA_MODE === 'supabase' && supabase) {
      await supabase.auth.signOut();
    }
    setAuthUser(null);
    dataService.saveAuthUser(null);
  }, [dataService]);

  const addMedicine = useCallback(
    (values: MedicineFormValues, source: UpdateSource = 'Manual Dashboard Edit') => {
      const now = new Date().toISOString();
      const availability = deriveAvailability(values.stockQuantity);
      const id = `med-${Date.now().toString(36)}`;
      const adminName = authUser?.name ?? DEMO_ADMIN_CREDENTIALS.name;

      persistStore((prev) => {
        const newMed: Medicine = {
          id,
          pharmacyId: prev.pharmacy.id || PHARMACY_ID,
          ...values,
          availability,
          lastUpdated: now,
        };

        const audit: InventoryUpdateRecord = {
          id: `upd-${Date.now().toString(36)}`,
          pharmacyId: prev.pharmacy.id || PHARMACY_ID,
          updatedAt: now,
          medicinesUpdatedCount: 1,
          source,
          adminName,
          notes: `Added new medicine record: ${values.name}`,
          changes: [
            {
              medicineId: id,
              medicineName: values.name,
              previousStock: 0,
              newStock: values.stockQuantity,
              previousAvailability: 'Out of Stock',
              newAvailability: availability,
            },
          ],
        };

        return {
          ...prev,
          medicines: [newMed, ...prev.medicines],
          inventoryUpdates: [audit, ...prev.inventoryUpdates],
        };
      });
    },
    [authUser, persistStore]
  );

  const updateMedicine = useCallback(
    (
      id: string,
      values: MedicineFormValues,
      source: UpdateSource = 'Manual Dashboard Edit'
    ) => {
      const now = new Date().toISOString();
      const adminName = authUser?.name ?? DEMO_ADMIN_CREDENTIALS.name;

      persistStore((prev) => {
        const existing = prev.medicines.find((m) => m.id === id);
        if (!existing) return prev;

        const newAvailability = deriveAvailability(values.stockQuantity);
        const updatedMed: Medicine = {
          ...existing,
          ...values,
          availability: newAvailability,
          lastUpdated: now,
        };

        const audit: InventoryUpdateRecord = {
          id: `upd-${Date.now().toString(36)}`,
          pharmacyId: prev.pharmacy.id || PHARMACY_ID,
          updatedAt: now,
          medicinesUpdatedCount: 1,
          source,
          adminName,
          notes: `Updated medicine details for ${values.name}.`,
          changes: [
            {
              medicineId: id,
              medicineName: values.name,
              previousStock: existing.stockQuantity,
              newStock: values.stockQuantity,
              previousAvailability: existing.availability,
              newAvailability,
            },
          ],
        };

        return {
          ...prev,
          medicines: prev.medicines.map((m) => (m.id === id ? updatedMed : m)),
          inventoryUpdates: [audit, ...prev.inventoryUpdates],
        };
      });
    },
    [authUser, persistStore]
  );

  const updateStockQuantity = useCallback(
    (
      id: string,
      newStock: number,
      source: UpdateSource = 'Manual Dashboard Edit',
      note?: string
    ) => {
      const safeStock = Math.max(0, Math.round(newStock));
      const now = new Date().toISOString();
      const adminName = authUser?.name ?? DEMO_ADMIN_CREDENTIALS.name;

      persistStore((prev) => {
        const existing = prev.medicines.find((m) => m.id === id);
        if (!existing || existing.stockQuantity === safeStock) return prev;

        const newAvailability = deriveAvailability(safeStock);
        const audit: InventoryUpdateRecord = {
          id: `upd-${Date.now().toString(36)}`,
          pharmacyId: prev.pharmacy.id || PHARMACY_ID,
          updatedAt: now,
          medicinesUpdatedCount: 1,
          source,
          adminName,
          notes: note ?? `Quick stock adjustment for ${existing.name}.`,
          changes: [
            {
              medicineId: id,
              medicineName: existing.name,
              previousStock: existing.stockQuantity,
              newStock: safeStock,
              previousAvailability: existing.availability,
              newAvailability,
            },
          ],
        };

        return {
          ...prev,
          medicines: prev.medicines.map((m) =>
            m.id === id
              ? {
                  ...m,
                  stockQuantity: safeStock,
                  availability: newAvailability,
                  lastUpdated: now,
                }
              : m
          ),
          inventoryUpdates: [audit, ...prev.inventoryUpdates],
        };
      });
    },
    [authUser, persistStore]
  );

  const deleteMedicine = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      const adminName = authUser?.name ?? DEMO_ADMIN_CREDENTIALS.name;

      persistStore((prev) => {
        const existing = prev.medicines.find((m) => m.id === id);
        if (!existing) return prev;

        const audit: InventoryUpdateRecord = {
          id: `upd-${Date.now().toString(36)}`,
          pharmacyId: prev.pharmacy.id || PHARMACY_ID,
          updatedAt: now,
          medicinesUpdatedCount: 1,
          source: 'Manual Dashboard Edit',
          adminName,
          notes: `Removed medicine record: ${existing.name}.`,
          changes: [
            {
              medicineId: id,
              medicineName: existing.name,
              previousStock: existing.stockQuantity,
              newStock: 0,
              previousAvailability: existing.availability,
              newAvailability: 'Out of Stock',
            },
          ],
        };

        return {
          ...prev,
          medicines: prev.medicines.filter((m) => m.id !== id),
          inventoryUpdates: [audit, ...prev.inventoryUpdates],
        };
      });
    },
    [authUser, persistStore]
  );

  const bulkImportMedicines = useCallback(
    (
      rows: ParsedCsvRow[],
      source: UpdateSource = 'CSV Bulk Import',
      note?: string
    ) => {
      const validRows = rows.filter(
        (r) => (r.action === 'create' || r.action === 'update') && r.data
      );
      let created = 0;
      let updated = 0;
      const now = new Date().toISOString();
      const adminName = authUser?.name ?? DEMO_ADMIN_CREDENTIALS.name;

      persistStore((prev) => {
        let nextMeds = [...prev.medicines];
        const changes: StockChangeItem[] = [];

        for (const row of validRows) {
          const data = row.data!;
          const newAvailability = deriveAvailability(data.stockQuantity);

          if (row.action === 'update' && row.existingId) {
            const existing = nextMeds.find((m) => m.id === row.existingId);
            if (existing) {
              updated++;
              changes.push({
                medicineId: existing.id,
                medicineName: data.name,
                previousStock: existing.stockQuantity,
                newStock: data.stockQuantity,
                previousAvailability: existing.availability,
                newAvailability,
              });
              nextMeds = nextMeds.map((m) =>
                m.id === existing.id
                  ? {
                      ...m,
                      ...data,
                      availability: newAvailability,
                      lastUpdated: now,
                    }
                  : m
              );
            }
          } else {
            created++;
            const newId = `med-${Date.now().toString(36)}-${created}`;
            changes.push({
              medicineId: newId,
              medicineName: data.name,
              previousStock: 0,
              newStock: data.stockQuantity,
              previousAvailability: 'Out of Stock',
              newAvailability,
            });
            nextMeds = [
              {
                id: newId,
                pharmacyId: prev.pharmacy.id || PHARMACY_ID,
                ...data,
                availability: newAvailability,
                lastUpdated: now,
              },
              ...nextMeds,
            ];
          }
        }

        if (changes.length === 0) return prev;

        const audit: InventoryUpdateRecord = {
          id: `upd-${Date.now().toString(36)}`,
          pharmacyId: prev.pharmacy.id || PHARMACY_ID,
          updatedAt: now,
          medicinesUpdatedCount: changes.length,
          source,
          adminName,
          notes:
            note ??
            `Bulk CSV import: ${created} added, ${updated} updated.`,
          changes,
        };

        return {
          ...prev,
          medicines: nextMeds,
          inventoryUpdates: [audit, ...prev.inventoryUpdates],
        };
      });

      return { created, updated };
    },
    [authUser, persistStore]
  );

  const updatePharmacyAndPharmacist = useCallback(
    (
      pharmacyPatch: Partial<PharmacyProfile>,
      pharmacistPatch: Partial<PharmacistProfile>
    ) => {
      const now = new Date().toISOString();
      persistStore((prev) => ({
        ...prev,
        pharmacy: { ...prev.pharmacy, ...pharmacyPatch, updatedAt: now },
        pharmacist: { ...prev.pharmacist, ...pharmacistPatch, updatedAt: now },
      }));
    },
    [persistStore]
  );

  const createWhatsAppRequest = useCallback(
    (weekLabel: string, summaryNote: string): WhatsAppUpdateRequest => {
      const now = new Date().toISOString();
      const newReq: WhatsAppUpdateRequest = {
        id: `wa-req-${Date.now().toString(36)}`,
        weekLabel,
        scheduledDate: now.slice(0, 10),
        status: 'Pending',
        sentAt: now,
        summaryNote,
      };
      persistStore((prev) => ({
        ...prev,
        whatsappRequests: [newReq, ...prev.whatsappRequests],
      }));
      return newReq;
    },
    [persistStore]
  );

  const applySimulatedWhatsAppSheet = useCallback(
    (requestId: string) => {
      const now = new Date().toISOString();
      const adminName = authUser?.name ?? DEMO_ADMIN_CREDENTIALS.name;
      let updatedCount = 0;

      persistStore((prev) => {
        const req = prev.whatsappRequests.find((r) => r.id === requestId);
        if (!req || !req.simulatedChanges || req.simulatedChanges.length === 0) {
          return prev;
        }

        const changes: StockChangeItem[] = [];
        let nextMeds = [...prev.medicines];

        for (const sim of req.simulatedChanges) {
          const match = nextMeds.find(
            (m) => m.name.toLowerCase() === sim.medicineName.toLowerCase()
          );
          if (!match) continue;
          const newAvailability = deriveAvailability(sim.newStock);
          changes.push({
            medicineId: match.id,
            medicineName: match.name,
            previousStock: match.stockQuantity,
            newStock: sim.newStock,
            previousAvailability: match.availability,
            newAvailability,
          });
          nextMeds = nextMeds.map((m) =>
            m.id === match.id
              ? {
                  ...m,
                  stockQuantity: sim.newStock,
                  availability: newAvailability,
                  lastUpdated: now,
                }
              : m
          );
        }

        updatedCount = changes.length;

        const audit: InventoryUpdateRecord = {
          id: `upd-${Date.now().toString(36)}`,
          pharmacyId: prev.pharmacy.id || PHARMACY_ID,
          updatedAt: now,
          medicinesUpdatedCount: changes.length,
          source: 'WhatsApp Stock Sheet',
          adminName,
          notes: `Imported submitted WhatsApp sheet (${req.fileName ?? req.weekLabel}).`,
          changes,
        };

        return {
          ...prev,
          medicines: nextMeds,
          inventoryUpdates:
            changes.length > 0 ? [audit, ...prev.inventoryUpdates] : prev.inventoryUpdates,
          whatsappRequests: prev.whatsappRequests.map((r) =>
            r.id === requestId
              ? {
                  ...r,
                  status: 'Completed',
                  completedAt: now,
                  summaryNote: `Verified & imported ${changes.length} medicine stock updates to public portal.`,
                }
              : r
          ),
        };
      });

      return { updatedCount };
    },
    [authUser, persistStore]
  );

  const resetDemoData = useCallback(async () => {
    setIsLoading(true);
    const fresh = await dataService.resetState();
    setStore(fresh);
    setIsLoading(false);
  }, [dataService]);

  const medicines = store?.medicines ?? [];
  const publicMedicines = useMemo(
    () => medicines.map(toPublicMedicine),
    [medicines]
  );

  const lastInventoryUpdateAt = useMemo(() => {
    const updateTimes = (store?.inventoryUpdates ?? []).map((u) => u.updatedAt);
    const medTimes = medicines.map((m) => m.lastUpdated);
    const all = [...updateTimes, ...medTimes].sort().reverse();
    return all[0] ?? null;
  }, [store?.inventoryUpdates, medicines]);

  const value: PharmacyContextValue = {
    pharmacy: store?.pharmacy ?? null,
    pharmacist: store?.pharmacist ?? null,
    medicines,
    publicMedicines,
    inventoryUpdates: store?.inventoryUpdates ?? [],
    whatsappRequests: store?.whatsappRequests ?? [],
    lastInventoryUpdateAt,
    authUser,
    isLoading,
    error,
    dataMode: DATA_MODE,
    retryLoad: loadData,
    simulateRefresh,
    login,
    logout,
    addMedicine,
    updateMedicine,
    updateStockQuantity,
    deleteMedicine,
    bulkImportMedicines,
    updatePharmacyAndPharmacist,
    createWhatsAppRequest,
    applySimulatedWhatsAppSheet,
    resetDemoData,
  };

  return (
    <PharmacyContext.Provider value={value}>{children}</PharmacyContext.Provider>
  );
}

export function usePharmacy() {
  const ctx = useContext(PharmacyContext);
  if (!ctx) throw new Error('usePharmacy must be used within PharmacyProvider');
  return ctx;
}
