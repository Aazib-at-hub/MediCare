# Software Requirements Specification (SRS)

## MediCare Pharmacy — Website, Public Transparency Portal & Inventory Dashboard

| Field | Detail |
| --- | --- |
| **Document ID** | SRS-MEDICARE-1.0 |
| **System Name** | MediCare Pharmacy Web Platform |
| **Version** | 1.0 |
| **Architecture** | Client-side React SPA with pluggable persistence adapters |
| **Repository** | `https://github.com/Aazib-at-hub/MediCare.git` (`main`) |
| **Last Updated** | 2026-12-31 |

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the architecture, routes, functional rules, data schemas, security policies, external interfaces, non-functional requirements, and verification matrix for the **MediCare Pharmacy** website, public medicine availability portal, sales pricing page, and admin inventory management dashboard.

### 1.2 Scope
The system delivers a responsive web application serving two audiences:
- **Public visitors** accessing pharmacy credentials, contact/location info, indicative medicine availability, and commercial pricing packages.
- **Authenticated administrators** managing medicines, internal stock quantities, pack/dosage-form visuals, CSV bulk imports/exports, pharmacy/pharmacist profile records, audit history, WhatsApp update requests, and printable QR code posters.

### 1.3 Definitions & Acronyms
- **DL No.:** Retail Drug Licence Number (Forms 20B / 21B, fictional demo format in seed data).
- **R.Ph.:** Registered Pharmacist.
- **MRP:** Maximum Retail Price (INR).
- **RLS:** PostgreSQL Row-Level Security enforced in Supabase.
- **SPA:** Single-Page Application served via client-side routing (`BrowserRouter`).
- **DPR:** Device Pixel Ratio.
- **RFC-4180:** Standard CSV formatting specification supporting quoted commas and escaped double quotes.

---

## 2. Overall System Architecture

### 2.1 Technology Stack
| Layer | Technology | Version / Notes |
| --- | --- | --- |
| **UI Framework** | React | `^19.0.0` |
| **Language** | TypeScript | `~5.7.2` (`strict: true`, `noUnusedLocals`, `noUnusedParameters`) |
| **Build Tool** | Vite | `^6.1.0` (`@vitejs/plugin-react`) |
| **Styling** | Tailwind CSS v4 | `^4.0.6` (`@tailwindcss/vite`, `@theme` tokens) |
| **Routing** | React Router DOM | `^7.1.5` (`BrowserRouter`, nested route guards) |
| **Icons** | `lucide-react` | `^0.475.0` |
| **QR Generation** | `qrcode` | `^1.5.4` (PNG DataURL 1024px + vector SVG) |
| **Backend SDK** | `@supabase/supabase-js` | `^2.49.1` (optional; anon key only) |
| **Graphics / Motion** | Native WebGL1 GLSL + CSS + `IntersectionObserver` + `rAF` | Zero external animation or 3D library overhead |
| **Hosting Target** | Vercel | SPA rewrite in `vercel.json` (`/(.*) -> /index.html`) |

### 2.2 Project Structure
```text
├── index.html                          # Fonts (Plus Jakarta Sans, Inter), metadata, SVG favicon
├── vercel.json                         # SPA fallback rewrite rule
├── .env.example                        # Optional VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY
├── public/images/
│   ├── pharmacy-hero.jpg               # Editorial pharmacy interior visual
│   └── pharmacist-portrait.jpg         # Registered pharmacist portrait
├── supabase/
│   └── schema.sql                      # PostgreSQL tables, public_medicines view, RLS policies
└── src/
    ├── index.css                       # Tailwind v4 tokens, type scale, reveal/spotlight/print CSS
    ├── main.tsx & App.tsx              # Providers, ScrollToTop, route definitions, 404 fallback
    ├── types/pharmacy.ts               # Core TypeScript domain models
    ├── data/seedData.ts                # Demo credentials, Lucknow pharmacy, 36 medicines, logs, WA reqs
    ├── hooks/useScrollMotion.ts        # rAF-driven scroll progress bar & parallax CSS var hooks
    ├── lib/
    │   ├── csv.ts                      # RFC-4180 parser, validator, export, template, sample CSV
    │   ├── dataService.ts              # LocalDemoDataService & SupabaseDataService adapters
    │   ├── dosageForm.ts               # 10 dosage-form options & deterministic inference
    │   ├── format.ts                   # IST open/closed status, INR, dates, wa.me & tel: builders
    │   └── supabaseClient.ts           # Conditional browser-safe Supabase client (anon key only)
    ├── context/
    │   ├── PharmacyContext.tsx         # Central state, CRUD, CSV import, WA actions, auth
    │   └── ToastContext.tsx            # Transient bottom-right toast notification stack
    ├── components/
    │   ├── admin/AdminGuard.tsx        # Route guard redirecting to /admin/login
    │   ├── layout/PublicLayout.tsx     # Demo bar, sticky header + scroll bar, drawer, footer
    │   ├── layout/AdminLayout.tsx      # Fixed desktop sidebar, mobile drawer, top bar, reset dialog
    │   ├── motion/                     # WebGLHeroCanvas, Reveal, SpotlightCard, ScrollProgressBar
    │   └── ui/                         # BrandLogo, AvailabilityBadge, DosageFormVisual, Modal, ConfirmDialog, Skeleton
    └── pages/
        ├── HomePage.tsx                # /
        ├── InventoryPage.tsx           # /inventory
        ├── PackagesPage.tsx            # /packages
        └── admin/                      # Login, Dashboard, Medicines, Profile, Updates, QrCode
```

---

## 3. Route Specification

| Route | Access | Layout | Primary Component | Key Capabilities |
| --- | --- | --- | --- | --- |
| `/` | Public | `PublicLayout` | `HomePage` | WebGL hero, parallax photo, live IST status, trust pillars, credentials, category ratio bars, contact, Google Maps |
| `/inventory` | Public | `PublicLayout` | `InventoryPage` | Search, filter, sort, dosage-form visuals, table/cards, loading/empty/error states, no internal stock |
| `/packages` | Public | `PublicLayout` | `PackagesPage` | Package A (₹5,000), Package B (₹10,000), ₹200/mo terms, comparison matrix, demo launch links |
| `/admin/login` | Public | Standalone | `AdminLoginPage` | Email/password validation, Demo Mode credentials card, one-click demo login |
| `/admin` | Protected | `AdminGuard` → `AdminLayout` | `AdminDashboardPage` | 5 KPIs, category stock bars, WhatsApp widget, quick actions, recent audit feed |
| `/admin/medicines` | Protected | `AdminGuard` → `AdminLayout` | `AdminMedicinesPage` | CRUD modal, 5×2 dosage-form picker, inline stock edit, delete confirm, CSV import/export |
| `/admin/profile` | Protected | `AdminGuard` → `AdminLayout` | `AdminProfilePage` | Edit pharmacy & pharmacist fields, photo URL/upload, live sticky public preview |
| `/admin/updates` | Protected | `AdminGuard` → `AdminLayout` | `AdminUpdatesPage` | WhatsApp weekly requests, message modal, simulated sheet import, monthly summary, audit log |
| `/admin/qr-code` | Protected | `AdminGuard` → `AdminLayout` | `AdminQrCodePage` | Dynamic QR (`/` or `/inventory`), custom domain override, copy URL, PNG/SVG download, A5 print |
| `*` | Public | `PublicLayout` | `NotFoundPage` | Graceful 404 fallback with links to `/` and `/inventory` |

---

## 4. Functional Requirements

### 4.1 Public Website (`FR-PUB`)
- **FR-PUB-01:** System shall render a 12-column hero section backed by a native WebGL1 GLSL shader (`WebGLHeroCanvas`) with automatic fallback to a CSS radial gradient when WebGL context creation fails.
- **FR-PUB-02:** System shall compute live pharmacy open/closed status strictly in `Asia/Kolkata` (IST) based on Mon–Sat `08:00–22:30` and Sunday `09:30–21:00`.
- **FR-PUB-03:** System shall display complete pharmacy identity, Drug Licence No., licence holder, validity, and registered pharmacist details (portrait, qualifications, registration number, council, bio) sourced dynamically from `PharmacyContext`.
- **FR-PUB-04:** System shall support one-click clipboard copy for Drug Licence No. and full store address with icon morph (`Copy` → `Check`) and toast confirmation.
- **FR-PUB-05:** System shall provide `tel:`, prefilled `wa.me` inquiry, and Google Maps embed/directions links.
- **FR-PUB-06:** System shall display footer disclaimer stating informational-only scope, no online ordering, physical stock confirmation requirement, fictional demo notice, and latest `lastInventoryUpdateAt` timestamp.

### 4.2 Public Medicine Inventory (`FR-INV`)
- **FR-INV-01:** Public inventory shall consume **only** `PublicMedicine` objects created by `toPublicMedicine()`, which explicitly omits `stockQuantity`.
- **FR-INV-02:** System shall support case-insensitive substring search across `name`, `brandName`, `genericName`, `manufacturer`, and `category`.
- **FR-INV-03:** System shall support category filtering (synced with `?category=` URL query parameter), availability filtering (`All`, `In Stock`, `Limited Stock`, `Out of Stock`), and sorting (`name-asc`, `name-desc`, `updated-desc`, `availability`).
- **FR-INV-04:** Indicative MRP shall render in INR format (`₹XX.XX`) only when `showPrice === true`; otherwise the UI shall render `"Confirm at counter"`.
- **FR-INV-05:** System shall display a deterministic clinical pack/dosage-form SVG visual (`DosageFormVisual`) for every medicine on both desktop table rows and mobile cards.
- **FR-INV-06:** System shall render loading skeletons during fetch/refresh, a clear empty-search state with `Reset Filters` and `Call to Inquire`, and an error state with `Retry`.
- **FR-INV-07:** System shall NOT render any cart, checkout, payment, or prescription upload UI.

### 4.3 Admin Authentication & Inventory Management (`FR-ADM`)
- **FR-ADM-01:** `AdminGuard` shall redirect unauthenticated access on any `/admin/*` route (except `/admin/login`) to `/admin/login`, preserving the target route via `location.state.from`.
- **FR-ADM-02:** In Demo Mode, authentication checks `admin@medicare-lucknow.demo` / `Medicare@2026`. In Supabase Mode, authentication delegates to `supabase.auth.signInWithPassword()`.
- **FR-ADM-03:** Availability status shall be derived deterministically from `stockQuantity` via `deriveAvailability()`:
  - `stockQuantity <= 0` → `'Out of Stock'`
  - `1 <= stockQuantity <= 15` → `'Limited Stock'`
  - `stockQuantity >= 16` → `'In Stock'`
- **FR-ADM-04:** Admins shall be able to add, edit, and delete medicine records (with mandatory `ConfirmDialog` before deletion). Every mutation appends an `InventoryUpdateRecord` audit entry and updates `lastUpdated`.
- **FR-ADM-05:** Inline table/card controls shall support `-5`, `+5`, and direct integer stock edits committed via `Enter` or Save icon.
- **FR-ADM-06:** Add/Edit modal shall validate required text fields (`name`, `brandName`, `genericName`, `manufacturer`), non-negative `stockQuantity`, and non-negative `priceMrp`.
- **FR-ADM-07:** **Pack / Dosage-Form Visual Inference (`inferDosageForm`)** shall assign one of 10 `DosageFormId` values using ordered regex precedence:
  1. `nasal|spray` → `nasal-spray`
  2. `thermometer|test strip|glucometer|monitor|1 unit|device` → `medical-device`
  3. `bandage|gauze|swab|dressing` → `first-aid`
  4. `sachet|powder|\bors\b` → `sachet`
  5. `jar|balm|vaporub` → `balm-jar`
  6. `tube|\bgel\b|cream|ointment` → `cream-tube`
  7. `capsule|softgel` → `capsule-pack` *(evaluated before `bottle`)*
  8. `gargle|antiseptic|disinfectant|dettol|savlon` → `antiseptic-bottle`
  9. `syrup|liquid|suspension|bottle|\d+\s*ml\b` → `syrup-bottle`
  10. Default fallback → `tablet-strip`
  Admins may override the auto-detected visual via a 5×2 picker or click **Auto-detect** to restore automatic matching.
- **FR-ADM-08:** **CSV Import & Export:**
  - Export generates UTF-8 BOM RFC-4180 CSV (`medicare-pharmacy-inventory-YYYY-MM-DD.csv`).
  - Template download provides headers plus 3 sample rows.
  - Import parses uploaded `.csv` files, pasted text, or one-click `SAMPLE_PHARMACY_STOCK_CSV`, classifies each row as `create` / `update` (case-insensitive match by `name`) / `error` (missing name/generic, invalid category, non-integer/negative stock, invalid MRP), auto-infers `dosageForm`, displays preview table, and applies valid rows atomically with a single batch audit log entry.
- **FR-ADM-09:** **Profile Management** shall update pharmacy and pharmacist details (including pharmacist portrait via URL or `FileReader` data URL capped at 2 MB) and immediately reflect changes across `/`, footer, and `/admin/qr-code`.
- **FR-ADM-10:** In Demo Mode, sidebar shall expose **Reset Demo Data** behind a confirmation dialog restoring `SEED_STATE`.

### 4.4 WhatsApp Update Workflow & Audit History (`FR-WA`)
- **FR-WA-01:** UI shall display an explicit notice that the workflow uses manual `wa.me` links and simulated sheet imports (no official WhatsApp Business API integration claimed).
- **FR-WA-02:** **Prepare WhatsApp Update Request** modal shall support editing recipient WhatsApp number, schedule label, and prefilled reminder message, with actions: `Copy Message`, `Open in WhatsApp`, and `Log Request as Sent` (adds `Pending` record).
- **FR-WA-03:** For `Submitted` requests containing `simulatedChanges`, admins shall review previous vs. new stock and resulting availability in a modal and apply all updates to live inventory, marking the request `Completed` and creating an audit log record with source `'WhatsApp Stock Sheet'`.
- **FR-WA-04:** Monthly Activity Summary shall aggregate update count and total medicines touched by `YYYY-MM` with proportional Deep Emerald progress bars.
- **FR-WA-05:** Audit trail shall filter by source (`All`, `WhatsApp Stock Sheet`, `CSV Bulk Import`, `Manual Dashboard Edit`) and expand each row to display per-medicine stock and availability transitions.

### 4.5 QR Code & Printable Counter Poster (`FR-QR`)
- **FR-QR-01:** System shall generate high-error-correction (`level: 'H'`) QR codes in Deep Emerald Dark (`#022C22` on `#FFFFFF`) targeting either `/` or `/inventory`, with optional custom base URL override.
- **FR-QR-02:** Users shall copy the active URL, download a 1024×1024 PNG, or download a vector SVG.
- **FR-QR-03:** Counter poster preview shall display the exact headline *"Scan to View Pharmacy Information & Medicine Availability."*, live address, phone, weekday hours, DL No., and R.Ph. registration number.
- **FR-QR-04:** `@media print` stylesheet (`A5 portrait`, `10mm` margin) shall hide all `.no-print` chrome and print strictly `.print-only-poster`.

### 4.6 Packages & Pricing (`FR-PKG`)
- **FR-PKG-01:** `/packages` shall present Package A (₹5,000), Package B (₹10,000), maintenance pricing (₹200/month after 6 months free covering 4 weekly updates, WhatsApp collection, 1 monthly audit, basic content corrections), domain exclusion, Vercel client-account ownership note, feature comparison table, and live links into the demo routes.

---

## 5. Data Model & Database Schema

### 5.1 Core TypeScript Entities (`src/types/pharmacy.ts`)
- `PharmacyProfile`: `id`, `name`, `tagline`, `addressLine1`, `addressLine2`, `city`, `state`, `pincode`, `phone`, `whatsapp`, `email`, `drugLicenceNo`, `licenceHolderName`, `licenceValidUntil`, `workingHoursWeekdays`, `workingHoursSunday`, `holidayNote`, `googleMapsUrl`, `googleMapsEmbedUrl`, `updatedAt`.
- `PharmacistProfile`: `id`, `pharmacyId`, `name`, `qualifications`, `registrationNumber`, `councilName`, `photoUrl`, `bio`, `updatedAt`.
- `Medicine`: `id`, `pharmacyId`, `name`, `brandName`, `genericName`, `manufacturer`, `category` (6 enum values), `stockQuantity`, `availability` (3 enum values), `priceMrp`, `showPrice`, `packSize`, `dosageForm?`, `lastUpdated`.
- `PublicMedicine`: `Omit<Medicine, 'stockQuantity'>`.
- `InventoryUpdateRecord`: `id`, `pharmacyId`, `updatedAt`, `medicinesUpdatedCount`, `changes: StockChangeItem[]`, `source`, `adminName`, `notes`.
- `WhatsAppUpdateRequest`: `id`, `weekLabel`, `scheduledDate`, `status`, `sentAt?`, `submittedAt?`, `completedAt?`, `fileName?`, `summaryNote`, `simulatedChanges?`.
- `AdminUser`: `id`, `email`, `name`, `role`.

### 5.2 Supabase PostgreSQL Schema (`supabase/schema.sql`)
- Tables: `public.pharmacies`, `public.pharmacists`, `public.admin_users` (FK to `auth.users`), `public.medicines` (includes generated stored `availability` column and optional `dosage_form text`), `public.inventory_updates` (`changes jsonb`).
- Indexes: `idx_medicines_pharmacy_category`, `idx_medicines_name_lower`, `idx_inventory_updates_pharmacy_date`.
- Public View: `public.public_medicines` exposes safe fields (including `dosage_form` and `CASE WHEN show_price THEN price_mrp ELSE NULL END`) and omits `stock_quantity`. Granted `SELECT` to `anon` and `authenticated`.
- Security Helper: `public.is_pharmacy_admin(target_pharmacy_id uuid)` (`SECURITY DEFINER STABLE`) checks `public.admin_users` membership for `auth.uid()`.
- RLS enabled on all 5 tables:
  - `pharmacies` / `pharmacists`: public `SELECT`; admin-only write/update.
  - `medicines` / `inventory_updates`: strict admin-only access (prevents public queries from reading internal `stock_quantity` or audit logs).
  - `admin_users`: users may only read their own record (`id = auth.uid()`).

### 5.3 Pluggable Persistence Layer (`src/lib/dataService.ts`)
- `DATA_MODE` resolves to `'supabase'` only when both `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are valid; otherwise defaults to `'demo'`.
- `LocalDemoDataService`: persists `DemoStoreState` in `localStorage` (`medicare_demo_state_v1`) and admin session in `medicare_demo_auth_v1`.
- `SupabaseDataService`: reads public/admin tables from Supabase when configured and gracefully falls back to `localDemoDataService` if tables are unseeded.
- *(Optional Deployment Extension)* A read-only `GoogleSheetsDataService` can be added implementing `PharmacyDataService` to ingest published Google Sheets/Excel CSV feeds for zero-database managed deployments.

---

## 6. External Interface Requirements

| Interface | Mechanism | Notes |
| --- | --- | --- |
| **WhatsApp Deep Link** | `https://wa.me/{digits}?text={encoded}` | Phone sanitized to digits; opens native WhatsApp or WhatsApp Web |
| **Telephone Link** | `tel:{digitsAndPlus}` | Click-to-call on mobile & desktop dialers |
| **Google Maps** | Embed `<iframe>` (`loading="lazy"`) + external search URL | Gomti Nagar, Lucknow location |
| **Web Fonts** | Google Fonts (`Plus Jakarta Sans`, `Inter`) | Preconnected in `index.html` with system fallbacks |
| **Browser APIs** | `localStorage`, `navigator.clipboard`, `FileReader`, `Blob` / `URL.createObjectURL`, `window.print` | Clipboard calls gracefully degrade to toast info if blocked |

---

## 7. Non-Functional Requirements

### 7.1 Security (`NFR-SEC`)
- **NFR-SEC-01:** Client code shall **never** reference, bundle, or accept a Supabase `service_role` key.
- **NFR-SEC-02:** All admin routes shall remain behind `AdminGuard`.
- **NFR-SEC-03:** Raw `stockQuantity` shall never render in public DOM nodes or `public_medicines` SQL view.
- **NFR-SEC-04:** CSV cells containing `,`, `"`, or newlines shall be RFC-4180 escaped on export; all user form inputs shall be trimmed and validated before state writes.

### 7.2 Performance (`NFR-PERF`)
- **NFR-PERF-01:** WebGL canvas shall cap DPR at `1.5`, disable depth/stencil/antialias buffers, use pure WebGL1 GLSL without extension requirements, and pause animation loops when scrolled out of view (`IntersectionObserver`) or when tab visibility changes.
- **NFR-PERF-02:** Scroll progress bar and hero parallax shall mutate DOM transforms/CSS custom properties inside `requestAnimationFrame` passive listeners (zero React re-renders per scroll frame).
- **NFR-PERF-03:** Pack visuals shall use compact inline SVGs rather than external raster assets.

### 7.3 Accessibility & Responsiveness (`NFR-ACC`)
- **NFR-ACC-01:** System shall respect `@media (prefers-reduced-motion: reduce)` by disabling CSS reveal transitions, pulsing dots, and rendering a static WebGL hero frame.
- **NFR-ACC-02:** Modals shall support `Escape` key dismissal, backdrop click dismissal, body scroll lock, and `role="dialog" aria-modal="true"`.
- **NFR-ACC-03:** Layouts shall remain usable without horizontal page overflow from `360px` mobile screens through `1440px+` desktop displays.
- **NFR-ACC-04:** Interactive elements shall include descriptive `aria-label` attributes where icon-only.

### 7.4 Reliability & Maintainability (`NFR-REL`)
- **NFR-REL-01:** TypeScript compilation must pass strictly (`tsc -b`) with zero unused locals/parameters.
- **NFR-REL-02:** `localStorage` read/write failures or malformed JSON shall fall back cleanly to `cloneSeedState()`.
- **NFR-REL-03:** All pharmacy/medicine data must remain clearly marked as demonstration data until replaced for a live client.

---

## 8. Verification & Test Matrix

| Check ID | Area | Verification Method | Expected Result |
| --- | --- | --- | --- |
| `VT-01` | Type Safety & Bundle | `npm run build` (`tsc -b && vite build`) | Exit code `0`; `dist/` generated with zero TS errors |
| `VT-02` | Route Serving | HTTP GET on all 9 routes against `vite preview` | Every route returns HTTP `200 text/html` |
| `VT-03` | Static Media | HTTP GET `/images/pharmacy-hero.jpg`, `/images/pharmacist-portrait.jpg` | HTTP `200 image/jpeg`, non-zero size |
| `VT-04` | Public Privacy | Inspect `/inventory` DOM & table headers | No `stockQuantity` displayed; `showPrice: false` shows `"Confirm at counter"` |
| `VT-05` | Search / Filter / Sort | Test `/inventory` search, category, status, sort, empty state | Accurate filtering, `?category=` sync, reset works |
| `VT-06` | Dosage-Form Library | Verify `inferDosageForm` & Admin 5×2 picker | Capsules resolve before bottles; manual override persists; Auto-detect resets |
| `VT-07` | Admin CRUD & Audit | Add, inline edit (`+5`/`-5`/input), edit, delete with confirm | Live updates reflected on `/`, `/inventory`, and `/admin/updates` |
| `VT-08` | CSV Import / Export | Load sample sheet, test invalid row, import valid, export CSV | Validation classifies create/update/error; Excel UTF-8 BOM download |
| `VT-09` | WhatsApp Workflow | Open modal, copy/log request, apply `Submitted` sheet | Status updates to `Completed`; stock & audit log updated |
| `VT-10` | QR & Print Poster | Toggle `/` vs `/inventory`, download PNG/SVG, trigger print | Valid QR updates; print view isolates `.print-only-poster` at A5 |
| `VT-11` | Responsive / Visual QA | Inspect desktop & ~390px mobile in live browser | Clean 12-column grids, WebGL/fallback renders, no overflow or console errors |
