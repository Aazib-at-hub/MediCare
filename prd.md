# Product Requirements Document (PRD)

## MediCare Pharmacy — Website, Public Transparency Portal & Inventory Dashboard

| Field | Detail |
| --- | --- |
| **Product Name** | MediCare Pharmacy (Sales Demonstration & Reusable Template Product) |
| **Tagline** | "Your Health. Our Priority." |
| **Version** | 1.0 |
| **Status** | Implemented (Demo Mode live; Supabase & Sheets production options documented) |
| **Target Market** | Independent Retail Pharmacies & Hospital Pharmacies in India |
| **Demo Location** | Vibhuti Khand, Gomti Nagar, Lucknow, Uttar Pradesh – 226010 |
| **Last Updated** | 2026-12-31 |

---

## 1. Executive Summary

Independent and hospital pharmacies across India rely heavily on walk-in trust, yet most lack a credible digital presence. Meanwhile, large e-pharmacy apps confuse patients with aggressive online-order flows, discounts, and unverified stock claims.

**MediCare Pharmacy** is a commercial-grade sales demonstration product showing how any licensed pharmacy can launch a clean, modern website that:
1. Publishes verifiable establishment and registered pharmacist credentials publicly.
2. Lets local patients check **indicative medicine availability** before visiting the counter.
3. Gives the pharmacy owner or managed service coordinator a practical **inventory dashboard**, **CSV/Excel import workflow**, **WhatsApp stock-collection process**, and **printable QR counter poster**.
4. Clearly presents a two-tier sales offering (**₹5,000** / **₹10,000**) plus low-cost managed maintenance (**₹200/month after 6 months free**).

---

## 2. Problem Statement

| Stakeholder Pain | Current Reality | MediCare Pharmacy Solution |
| --- | --- | --- |
| **Patients** | Waste trips to local pharmacies only to find a prescribed medicine out of stock, or struggle to verify store timings/location. | Mobile-first availability lookup with generic salt, pack visual, indicative status, and one-tap Call / WhatsApp confirmation. |
| **Pharmacy Owners** | Want a professional website and Google/QR presence without paying e-commerce platform commissions or maintaining hundreds of product photos. | Turnkey transparency site with zero per-SKU photo burden (10 built-in clinical dosage-form visuals) and optional weekly WhatsApp stock updates. |
| **Regulatory Trust** | Drug licence numbers and pharmacist registration details are tucked away on paper frames behind the counter. | Clean public credentials section displaying establishment licence, proprietor, validity, and registered pharmacist portrait & registration number. |
| **Agency / Seller** | Needs a convincing, fully interactive live demo to close ₹5,000–₹10,000 website deals with real pharmacy owners. | End-to-end working demo with fictional Lucknow data, `/packages` pitch deck, `/admin` dashboard, and printable QR standee. |

---

## 3. Product Positioning & Explicit Non-Goals

This product is strictly a **transparency and information portal**, **not an e-pharmacy**.

### In Scope
- Public pharmacy website with credentials, services, hours, contact links, and Google Maps embed.
- Searchable, filterable, sortable indicative medicine availability directory.
- Zero-upkeep pack/dosage-form visual library (10 built-in clinical SVG visuals).
- Protected admin dashboard for medicine CRUD, inline stock edits, CSV import/export, profile management, audit logs, and printable QR code generation.
- Simulated manual WhatsApp weekly stock-collection workflow (`wa.me` prefilled message + stock sheet import preview).
- Commercial packages & maintenance pricing presentation (`/packages`).

### Explicit Non-Goals (Out of Scope)
- **No** online medicine purchases, shopping cart, or payment checkout.
- **No** prescription file uploads or teleconsultation workflows.
- **No** home-delivery order management or rider tracking.
- **No** hotlinking external image URLs copied from Google Images or embedded Google Image Search inside the admin panel.
- **No** official WhatsApp Business API integration (manual `wa.me` link workflow only; clearly disclosed in the UI).
- **No** exposure of raw internal stock quantities (`stockQuantity`) on public routes.

---

## 4. Target Personas

1. **Pharmacy Owner / Proprietor (Primary Buyer)**
   - Non-technical small business owner managing 1–3 retail counters.
   - Cares about trust, store footfall, low monthly cost, simple Excel/WhatsApp updates, and keeping ownership of their domain and hosting.
2. **Registered Pharmacist**
   - Oversees dispensing compliance and prescription verification.
   - Values accurate public display of qualifications, registration number, and clear disclaimers ("subject to in-store confirmation").
3. **Local Patient / Walk-In Customer**
   - Usually accesses the site on a mid-range smartphone after scanning a counter QR code or clicking a Google Maps link.
   - Needs fast lookup by medicine name/generic salt, store hours (Open Now/Closed), phone number, and directions.
4. **Managed Service Coordinator (Seller / Maintainer)**
   - Runs the ₹200/month maintenance plan: sends 4 weekly WhatsApp reminders, collects stock sheets, updates the inventory, performs 1 monthly audit, and applies basic content corrections.

---

## 5. Commercial Offerings & Pricing Strategy

| Tier | One-Time Setup | Maintenance | Included Scope |
| --- | --- | --- | --- |
| **Package A — Basic Pharmacy Website** | **₹5,000** | 6 months free, then ₹200/month (optional) | Responsive public website (`/`), pharmacy & pharmacist credentials, contact & WhatsApp buttons, Google Maps location, QR code & printable A5 counter poster. |
| **Package B — Website + Inventory Dashboard** *(Recommended)* | **₹10,000** | 6 months free, then ₹200/month | Everything in Package A **plus** public availability portal (`/inventory`), protected admin dashboard (`/admin`), medicine CRUD & inline stock editing, bulk CSV import/export, 10 built-in dosage-form visuals, inventory update history, monthly activity summary, and WhatsApp update workflow. |

### Maintenance Plan Terms (₹200/month after 6 months free)
- **4 scheduled inventory updates per month** (weekly cycle).
- **WhatsApp-based stock collection** reminders and manual sheet processing.
- **1 monthly website audit** (links, speed, credentials, mobile layout).
- **Basic content corrections** (hours, phone numbers, notices).

### Ownership & Exclusions
- **Domain registration charges are excluded** and billed directly to the client by their registrar.
- **Vercel hosting is configured through the client's own account** for complete client ownership.

---

## 6. Functional Scope by Module

### 6.1 Public Homepage (`/`)
- **WebGL Hero Section:** Pharmacy name, tagline, short introduction, Lucknow address, `Open Now / Closed` live IST status, available medicine ratio, prominent **View Medicine Inventory** CTA, **Contact**, and **Directions** buttons, plus editorial pharmacy interior visual with subtle scroll-linked parallax.
- **Trust & Standards (`01 /`):** Four pillars covering Licensed Pharmacy, Registered Pharmacist, Professional Service, and Working Hours.
- **Official Credentials (`02 /`):** Complete address, fictional demo Drug Licence No. (`UP-LKO-20B-DEMO-04182 / 21B-DEMO-04183`) with one-click copy, licence holder, validity, email/phone, and Registered Pharmacist card (`Dr. Ananya Srivastava`, portrait, qualifications, `UPPC-DEMO-84921`, bio).
- **Medicine Directory Preview (`03 /`):** 6 category cards showing live available/listed counts and emerald availability ratio bars linking directly into `/inventory?category=...`.
- **Contact, Hours & Location (`04 /`):** Call link, WhatsApp inquiry link, copy-address action, weekday/Sunday/holiday schedule, embedded Google Maps view, and **Open in Google Maps** CTA.
- **Footer & Legal Notice:** Pharmacy details, key links, live `Last Inventory Updated` timestamp, non-e-pharmacy disclaimer, and demo data notice.

### 6.2 Public Medicine Inventory (`/inventory`)
- Live summary filter cards (`Total Listed`, `In Stock`, `Limited Stock`, `Out of Stock`) using single Deep Emerald active highlight.
- Non-e-pharmacy & physical confirmation disclaimer banner.
- Search by medicine name, brand, generic composition, manufacturer, or category.
- Filter by category and availability; sort alphabetically (`A–Z`, `Z–A`), recently updated, or by availability.
- Built-in clinical pack/dosage-form visual alongside every medicine record.
- Responsive table on desktop (with hover indicator) and structured cards on mobile (with Call & WhatsApp Confirm links).
- Indicative MRP shown **only** when `showPrice` is enabled; otherwise renders `"Confirm at counter"`.
- Complete loading skeleton, empty-search state (`Reset Filters` + `Call to Inquire`), and error/retry states.

### 6.3 Sales & Pricing Presentation (`/packages`)
- Side-by-side Package A (₹5,000) vs Package B (₹10,000) presentation cards.
- Maintenance terms breakdown (₹200/month after 6 months free) and domain/Vercel ownership notes.
- Feature comparison matrix.
- Interactive demo launchpad linking directly into `/`, `/inventory`, `/admin`, and `/admin/qr-code`.

### 6.4 Admin Inventory Dashboard (`/admin/*`)
Protected by authentication guard redirecting unauthenticated users to `/admin/login`.
- **Overview (`/admin`):** 5 KPI cards (Total Records, Available, Out of Stock, Recently Updated 7d, Last Sync), category stock health bars, quick actions, WhatsApp weekly workflow summary, and recent audit activity.
- **Medicine Management (`/admin/medicines`):**
  - Search, category filter, availability filter.
  - Inline stock quantity editing (`-5`, `+5`, numeric input + Enter/save) with automatic availability recalculation (`0 = Out of Stock`, `1–15 = Limited Stock`, `16+ = In Stock`) and audit logging.
  - Add/Edit Medicine modal with field validation, public MRP display toggle, and a **5×2 one-click Pack / Dosage-Form Visual Picker** with real-time auto-detection and manual override.
  - Delete confirmation dialog.
  - CSV bulk import (file upload, paste, downloadable template, one-click sample stock sheet, row-by-row validation preview) and UTF-8 BOM CSV export (Excel compatible).
- **Pharmacy Profile Management (`/admin/profile`):** Edit pharmacy details, licence info, contact, working hours, Google Maps URL, and pharmacist details (including photo URL or local image upload) with a sticky Live Public Preview card. Changes reflect immediately on `/`, footer, and QR poster.
- **Updates & WhatsApp Workflow (`/admin/updates`):**
  - Weekly update schedule strip (4 weekly slots/month), status summary cards, and explicit demo workflow notice.
  - **Prepare WhatsApp Update Request** modal (editable phone number, schedule label, prefilled message, Copy, Open in WhatsApp `wa.me`, Log Request as Sent).
  - Simulated submitted stock sheet review/import workflow updating live inventory and completing the request.
  - Monthly activity summary chart + source-filterable expandable audit trail (`previousStock → newStock`, availability transition, source, responsible admin).
- **QR Code & Poster (`/admin/qr-code`):**
  - Scannable QR generation (`qrcode` library) targeting `/` or `/inventory` with optional custom domain override.
  - Copy public URL, download PNG (1024px), download SVG (print-shop vector), and print isolated A5 counter poster reading: *"Scan to View Pharmacy Information & Medicine Availability."*

---

## 7. Design & Motion Principles

- **Healthcare Aesthetic:** Clean white surfaces, neutral slate greys (`#F8FAFC`), restrained shadows, rounded cards, no cartoon illustrations, no generic SaaS clutter.
- **Single Accent Colour:** Deep Emerald `#065F46` (hover `#047857`, dark `#022C22`, whisper mint `#ECFDF5` / `#D1FAE5`). Semantic status colours (amber/rose) are restricted solely to availability pill dots and destructive warnings.
- **12-Column Architectural Grid & Type Scale:** Consistent responsive 12-column layouts with `.type-display`, `.type-h2`, `.type-h3`, `.type-eyebrow` (`01 /`–`04 /` indices), `.type-lead`, and `tabular-nums`.
- **Purposeful Motion:** Lightweight native WebGL1 hero light-field shader (with CSS fallback), scroll-linked header hairline & hero counter-parallax, one-shot staggered `IntersectionObserver` reveals, pointer-tracked emerald spotlight cards, tactile press feedback, pulsing live status dot, and full `prefers-reduced-motion` compliance.
- **Visual Assets Strategy:** Real photography reserved for the pharmacy interior and pharmacist portrait (high-trust, rarely changes). Medicine records use 10 built-in zero-upkeep clinical SVG pack visuals to eliminate broken hotlinks, copyright/watermark risk, and manual photo curation.

---

## 8. Operating & Data Persistence Modes

| Mode | Storage / Backend | Best Fit | Admin Writes |
| --- | --- | --- | --- |
| **Demo Mode** *(default)* | Browser `localStorage` (`medicare_demo_state_v1`) + fictional seed data | Sales demos & browser walkthroughs | Instant, persistent per browser, one-click reset |
| **Zero-DB Managed Mode** *(recommended optional path)* | Published Google Sheets / Excel CSV read-only feed | Package B clients where your team runs the 4 weekly WhatsApp updates at ₹0 infra cost | Updates done in Google Sheets/Excel (read-only on web unless Apps Script/serverless endpoint is added) |
| **Supabase Production Mode** | PostgreSQL + Supabase Auth + RLS (`supabase/schema.sql`) | Clients who want to log in directly at `/admin` and manage stock themselves | Full authenticated CRUD + persistent audit log |

---

## 9. Demo Data Requirements

- At least **30 realistic medicine records** (implemented: **36 records**, 6 each across Pain Relief, General Healthcare, Vitamins, Gastrointestinal Care, Allergy Care, and First Aid).
- Mix of `In Stock`, `Limited Stock`, and `Out of Stock` statuses; mix of public MRP (`showPrice: true`) and counter-confirmation items (`showPrice: false`).
- **9 historical audit records** spanning Oct–Dec 2026 so Monthly Activity Summary displays meaningful multi-month trends.
- **5 WhatsApp update requests** including 1 `Submitted` sheet ready to review and import.
- All licence numbers, registration IDs, names, emails, phone numbers, and street numbers are strictly fictional demonstration data.

---

## 10. Success Metrics & Acceptance Criteria

### Sales Demo KPIs
- Complete walkthrough of `/` → `/inventory` → `/packages` → `/admin` → `/admin/qr-code` in under 3 minutes on desktop or mobile.
- Zero broken images, zero non-functional buttons, zero fake links, zero console errors.
- Convincing print-ready A5 QR counter poster output using native browser print dialog.

### Release Acceptance Criteria
- All 9 routes (`/`, `/inventory`, `/packages`, `/admin/login`, `/admin`, `/admin/medicines`, `/admin/profile`, `/admin/updates`, `/admin/qr-code`) load directly on reload via SPA rewrites (`vercel.json`).
- Strict separation between public `PublicMedicine` (omitting `stockQuantity`) and private admin `Medicine`.
- Production build (`tsc -b && vite build`) passes with zero TypeScript errors.
- Demo credentials and non-production disclaimers clearly visible on demo screens without obscuring the real pharmacy look and feel.
