import {
  MEDICINE_CATEGORIES,
  type Medicine,
  type MedicineCategory,
  type MedicineFormValues,
} from '../types/pharmacy';
import { inferDosageForm } from './dosageForm';

export const CSV_HEADERS = [
  'Medicine Name',
  'Brand Name',
  'Generic Name',
  'Manufacturer',
  'Category',
  'Stock Quantity',
  'MRP (INR)',
  'Show Price (true/false)',
  'Pack Size',
];

export const SAMPLE_PHARMACY_STOCK_CSV = `Medicine Name,Brand Name,Generic Name,Manufacturer,Category,Stock Quantity,MRP (INR),Show Price (true/false),Pack Size
Saridon Advance,Saridon,Paracetamol 250mg + Propyphenazone 150mg + Caffeine 50mg,Bayer Consumer Care,Pain Relief,45,48.00,true,Strip of 10 tablets
Betadine 2% Gargle Mint,Betadine,Povidone-Iodine 2% w/v,Win-Medicare Pvt. Ltd.,General Healthcare,26,242.00,false,Bottle of 100ml
Econorm Probiotic Sachet,Econorm,Saccharomyces boulardii 250mg,Dr. Reddy's Laboratories,Gastrointestinal Care,40,58.00,false,Sachet of 765mg
Burnol Antiseptic Cream,Burnol,Aminacrine HCl + Cetrimide,Dr. Morepen,First Aid,28,72.00,true,Tube of 20g
Zincovit Tablet,Zincovit,Multivitamin + Zinc + Grape Seed Extract,Apex Laboratories Pvt. Ltd.,Vitamins,65,105.00,true,Strip of 15 tablets`;

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * RFC-4180 compliant CSV parser supporting quoted commas and escaped quotes.
 */
function parseCsvLines(rawText: string): string[][] {
  const text = rawText.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }

  return rows.filter((r) => r.some((val) => val.length > 0));
}

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob(['\uFEFF' + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportMedicinesToCsv(medicines: Medicine[]): void {
  const today = new Date().toISOString().slice(0, 10);
  const lines = [
    CSV_HEADERS.map(escapeCsvCell).join(','),
    ...medicines.map((m) =>
      [
        m.name,
        m.brandName,
        m.genericName,
        m.manufacturer,
        m.category,
        m.stockQuantity,
        m.priceMrp.toFixed(2),
        m.showPrice,
        m.packSize,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  downloadBlob(
    lines.join('\r\n'),
    `medicare-pharmacy-inventory-${today}.csv`,
    'text/csv;charset=utf-8;'
  );
}

export function downloadCsvTemplate(): void {
  const sampleRows = [
    [
      'Dolo 650 Tablet',
      'Dolo',
      'Paracetamol 650mg',
      'Micro Labs Ltd.',
      'Pain Relief',
      '120',
      '33.75',
      'true',
      'Strip of 15 tablets',
    ],
    [
      'Zincovit Tablet',
      'Zincovit',
      'Multivitamin + Minerals',
      'Apex Laboratories',
      'Vitamins',
      '60',
      '105.00',
      'true',
      'Strip of 15 tablets',
    ],
    [
      'Allegra 120mg Tablet',
      'Allegra',
      'Fexofenadine 120mg',
      'Sanofi India Ltd.',
      'Allergy Care',
      '0',
      '238.00',
      'false',
      'Strip of 10 tablets',
    ],
  ];

  const csv = [
    CSV_HEADERS.map(escapeCsvCell).join(','),
    ...sampleRows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  downloadBlob(csv, 'medicare-inventory-template.csv', 'text/csv;charset=utf-8;');
}

export interface ParsedCsvRow {
  rowNumber: number;
  action: 'create' | 'update' | 'error';
  data?: MedicineFormValues;
  existingId?: string;
  previousStock?: number;
  rawName: string;
  error?: string;
}

function normalizeCategory(input: string): MedicineCategory | null {
  const normalized = input.trim().toLowerCase();
  const match = MEDICINE_CATEGORIES.find((cat) => cat.toLowerCase() === normalized);
  return match ?? null;
}

export function parseInventoryCsv(
  csvText: string,
  existingMedicines: Medicine[]
): ParsedCsvRow[] {
  const rows = parseCsvLines(csvText);
  if (rows.length === 0) return [];

  const headerLower = rows[0].map((h) => h.toLowerCase());
  const hasHeader = headerLower.some(
    (h) => h.includes('medicine') || h.includes('generic') || h.includes('stock')
  );
  const dataRows = hasHeader ? rows.slice(1) : rows;

  const existingByName = new Map<string, Medicine>();
  for (const med of existingMedicines) {
    existingByName.set(med.name.trim().toLowerCase(), med);
  }

  return dataRows.map((cells, idx) => {
    const rowNumber = hasHeader ? idx + 2 : idx + 1;
    const [
      name = '',
      brandName = '',
      genericName = '',
      manufacturer = '',
      categoryRaw = '',
      stockRaw = '',
      mrpRaw = '',
      showPriceRaw = 'true',
      packSize = '',
    ] = cells;

    if (!name) {
      return {
        rowNumber,
        action: 'error',
        rawName: '(empty)',
        error: 'Medicine Name is required.',
      };
    }

    if (!genericName) {
      return {
        rowNumber,
        action: 'error',
        rawName: name,
        error: 'Generic Name is required.',
      };
    }

    const category = normalizeCategory(categoryRaw);
    if (!category) {
      return {
        rowNumber,
        action: 'error',
        rawName: name,
        error: `Invalid category "${categoryRaw}". Use one of: ${MEDICINE_CATEGORIES.join(', ')}.`,
      };
    }

    const stockQuantity = Number(stockRaw);
    if (stockRaw === '' || !Number.isFinite(stockQuantity) || stockQuantity < 0 || !Number.isInteger(stockQuantity)) {
      return {
        rowNumber,
        action: 'error',
        rawName: name,
        error: `Stock Quantity "${stockRaw}" must be a non-negative whole number.`,
      };
    }

    const priceMrp = Number(mrpRaw);
    if (mrpRaw === '' || !Number.isFinite(priceMrp) || priceMrp < 0) {
      return {
        rowNumber,
        action: 'error',
        rawName: name,
        error: `MRP "${mrpRaw}" must be a valid non-negative number.`,
      };
    }

    const showPriceNormalized = showPriceRaw.toLowerCase();
    const showPrice =
      showPriceNormalized === 'true' ||
      showPriceNormalized === 'yes' ||
      showPriceNormalized === '1' ||
      showPriceNormalized === '';

    const resolvedPackSize = packSize || '1 Pack';
    const values: MedicineFormValues = {
      name,
      brandName: brandName || name.split(' ')[0],
      genericName,
      manufacturer: manufacturer || 'Not Specified',
      category,
      stockQuantity,
      priceMrp: Math.round(priceMrp * 100) / 100,
      showPrice,
      packSize: resolvedPackSize,
      dosageForm: inferDosageForm(resolvedPackSize, name, category),
    };

    const existing = existingByName.get(name.toLowerCase());
    if (existing) {
      return {
        rowNumber,
        action: 'update',
        data: values,
        existingId: existing.id,
        previousStock: existing.stockQuantity,
        rawName: name,
      };
    }

    return {
      rowNumber,
      action: 'create',
      data: values,
      rawName: name,
    };
  });
}
