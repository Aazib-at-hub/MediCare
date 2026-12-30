import type { DosageFormId, Medicine, MedicineCategory } from '../types/pharmacy';

export interface DosageFormOption {
  id: DosageFormId;
  label: string;
  shortLabel: string;
  hint: string;
}

export const DOSAGE_FORMS: ReadonlyArray<DosageFormOption> = [
  {
    id: 'tablet-strip',
    label: 'Tablet Strip',
    shortLabel: 'Tablet',
    hint: 'Blister strips & chewables',
  },
  {
    id: 'capsule-pack',
    label: 'Capsule Pack',
    shortLabel: 'Capsule',
    hint: 'Hard capsules & softgels',
  },
  {
    id: 'syrup-bottle',
    label: 'Syrup / Liquid',
    shortLabel: 'Syrup',
    hint: 'Oral solutions & suspensions',
  },
  {
    id: 'cream-tube',
    label: 'Cream / Gel Tube',
    shortLabel: 'Cream / Gel',
    hint: 'Topical ointments & gels',
  },
  {
    id: 'nasal-spray',
    label: 'Nasal Spray',
    shortLabel: 'Spray',
    hint: 'Metered sprays & drops',
  },
  {
    id: 'sachet',
    label: 'Powder Sachet',
    shortLabel: 'Sachet',
    hint: 'ORS & probiotic sachets',
  },
  {
    id: 'balm-jar',
    label: 'Balm Jar',
    shortLabel: 'Balm Jar',
    hint: 'Vaporubs & topical jars',
  },
  {
    id: 'antiseptic-bottle',
    label: 'Antiseptic Solution',
    shortLabel: 'Antiseptic',
    hint: 'Gargles & disinfectants',
  },
  {
    id: 'first-aid',
    label: 'First Aid Supply',
    shortLabel: 'First Aid',
    hint: 'Bandages, gauze & swabs',
  },
  {
    id: 'medical-device',
    label: 'Medical Device',
    shortLabel: 'Device',
    hint: 'Thermometers & test strips',
  },
];

const DOSAGE_FORM_MAP = new Map<DosageFormId, DosageFormOption>(
  DOSAGE_FORMS.map((item) => [item.id, item])
);

/**
 * Deterministic ordered dosage-form inference from pack size, medicine name, and category.
 * Capsule check runs before bottle check so "Bottle of 30 capsules" maps cleanly to capsule-pack.
 */
export function inferDosageForm(
  packSize: string,
  name = '',
  category?: MedicineCategory
): DosageFormId {
  const haystack = `${name} ${packSize} ${category ?? ''}`.toLowerCase();

  if (/\b(nasal|spray)\b/.test(haystack)) {
    return 'nasal-spray';
  }
  if (/(thermometer|test strip|glucometer|monitor|1 unit|device)/.test(haystack)) {
    return 'medical-device';
  }
  if (/(bandage|gauze|swab|dressing)/.test(haystack)) {
    return 'first-aid';
  }
  if (/(sachet|powder|\bors\b)/.test(haystack)) {
    return 'sachet';
  }
  if (/(jar|balm|vaporub)/.test(haystack)) {
    return 'balm-jar';
  }
  if (/(tube|\bgel\b|cream|ointment)/.test(haystack)) {
    return 'cream-tube';
  }
  if (/(capsule|softgel)/.test(haystack)) {
    return 'capsule-pack';
  }
  if (/(gargle|antiseptic|disinfectant|dettol|savlon)/.test(haystack)) {
    return 'antiseptic-bottle';
  }
  if (/(syrup|liquid|suspension|bottle|\d+\s*ml\b)/.test(haystack)) {
    return 'syrup-bottle';
  }
  return 'tablet-strip';
}

export function resolveMedicineDosageForm(
  med: Pick<Medicine, 'dosageForm' | 'packSize' | 'name' | 'category'>
): DosageFormId {
  return med.dosageForm ?? inferDosageForm(med.packSize, med.name, med.category);
}

export function getDosageFormLabel(id: DosageFormId): string {
  return DOSAGE_FORM_MAP.get(id)?.label ?? 'Tablet Strip';
}
