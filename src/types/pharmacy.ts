export type MedicineCategory =
  | 'Pain Relief'
  | 'General Healthcare'
  | 'Vitamins'
  | 'Gastrointestinal Care'
  | 'Allergy Care'
  | 'First Aid';

export const MEDICINE_CATEGORIES: MedicineCategory[] = [
  'Pain Relief',
  'General Healthcare',
  'Vitamins',
  'Gastrointestinal Care',
  'Allergy Care',
  'First Aid',
];

export type AvailabilityStatus = 'In Stock' | 'Limited Stock' | 'Out of Stock';

export type DosageFormId =
  | 'tablet-strip'
  | 'capsule-pack'
  | 'syrup-bottle'
  | 'cream-tube'
  | 'nasal-spray'
  | 'sachet'
  | 'balm-jar'
  | 'antiseptic-bottle'
  | 'first-aid'
  | 'medical-device';

export const AVAILABILITY_STATUSES: AvailabilityStatus[] = [
  'In Stock',
  'Limited Stock',
  'Out of Stock',
];

export interface PharmacyProfile {
  id: string;
  name: string;
  tagline: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  email: string;
  drugLicenceNo: string;
  licenceHolderName: string;
  licenceValidUntil: string;
  workingHoursWeekdays: string;
  workingHoursSunday: string;
  holidayNote: string;
  googleMapsUrl: string;
  googleMapsEmbedUrl: string;
  updatedAt: string;
}

export interface PharmacistProfile {
  id: string;
  pharmacyId: string;
  name: string;
  qualifications: string;
  registrationNumber: string;
  councilName: string;
  photoUrl: string;
  bio: string;
  updatedAt: string;
}

export interface Medicine {
  id: string;
  pharmacyId: string;
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  category: MedicineCategory;
  stockQuantity: number;
  availability: AvailabilityStatus;
  priceMrp: number;
  showPrice: boolean;
  packSize: string;
  dosageForm?: DosageFormId;
  lastUpdated: string;
}

/**
 * Public-safe medicine record strictly omitting internal stockQuantity.
 */
export type PublicMedicine = Omit<Medicine, 'stockQuantity'>;

export interface StockChangeItem {
  medicineId: string;
  medicineName: string;
  previousStock: number;
  newStock: number;
  previousAvailability: AvailabilityStatus;
  newAvailability: AvailabilityStatus;
}

export type UpdateSource =
  | 'WhatsApp Stock Sheet'
  | 'CSV Bulk Import'
  | 'Manual Dashboard Edit';

export interface InventoryUpdateRecord {
  id: string;
  pharmacyId: string;
  updatedAt: string;
  medicinesUpdatedCount: number;
  changes: StockChangeItem[];
  source: UpdateSource;
  adminName: string;
  notes: string;
}

export type WhatsAppRequestStatus = 'Completed' | 'Pending' | 'Submitted';

export interface SimulatedStockChange {
  medicineName: string;
  newStock: number;
}

export interface WhatsAppUpdateRequest {
  id: string;
  weekLabel: string;
  scheduledDate: string;
  status: WhatsAppRequestStatus;
  sentAt?: string;
  submittedAt?: string;
  completedAt?: string;
  fileName?: string;
  summaryNote: string;
  simulatedChanges?: SimulatedStockChange[];
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'Owner' | 'Pharmacy Manager' | 'Inventory Coordinator';
}

export interface DemoStoreState {
  pharmacy: PharmacyProfile;
  pharmacist: PharmacistProfile;
  medicines: Medicine[];
  inventoryUpdates: InventoryUpdateRecord[];
  whatsappRequests: WhatsAppUpdateRequest[];
}

export interface MedicineFormValues {
  name: string;
  brandName: string;
  genericName: string;
  manufacturer: string;
  category: MedicineCategory;
  stockQuantity: number;
  priceMrp: number;
  showPrice: boolean;
  packSize: string;
  dosageForm?: DosageFormId;
}
