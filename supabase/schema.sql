-- MediCare Pharmacy Transparency Portal & Admin Inventory Schema
-- Production Supabase PostgreSQL migration with strict Row-Level Security (RLS)
-- Note: Never expose service_role keys in frontend code.

create extension if not exists "pgcrypto";

-- 1. Pharmacies
create table if not exists public.pharmacies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tagline text not null default 'Your Health. Our Priority.',
  address_line_1 text not null,
  address_line_2 text,
  city text not null,
  state text not null,
  pincode text not null,
  phone text not null,
  whatsapp text not null,
  email text not null,
  drug_licence_no text not null,
  licence_holder_name text not null,
  licence_valid_until text not null,
  working_hours_weekdays text not null,
  working_hours_sunday text not null,
  holiday_note text,
  google_maps_url text,
  google_maps_embed_url text,
  updated_at timestamptz not null default now()
);

-- 2. Pharmacists
create table if not exists public.pharmacists (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  name text not null,
  qualifications text not null,
  registration_number text not null,
  council_name text not null,
  photo_url text,
  bio text,
  updated_at timestamptz not null default now()
);

-- 3. Admin Users (linked to Supabase Auth users)
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  email text not null unique,
  name text not null,
  role text not null check (role in ('Owner', 'Pharmacy Manager', 'Inventory Coordinator')),
  created_at timestamptz not null default now()
);

-- 4. Medicines (private stock_quantity retained here; omitted from public view)
create table if not exists public.medicines (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  name text not null,
  brand_name text not null,
  generic_name text not null,
  manufacturer text not null,
  category text not null check (
    category in (
      'Pain Relief',
      'General Healthcare',
      'Vitamins',
      'Gastrointestinal Care',
      'Allergy Care',
      'First Aid'
    )
  ),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  availability text generated always as (
    case
      when stock_quantity = 0 then 'Out of Stock'
      when stock_quantity <= 15 then 'Limited Stock'
      else 'In Stock'
    end
  ) stored,
  price_mrp numeric(10, 2) not null default 0 check (price_mrp >= 0),
  show_price boolean not null default true,
  pack_size text not null default '1 Pack',
  dosage_form text,
  last_updated timestamptz not null default now()
);

create index if not exists idx_medicines_pharmacy_category
  on public.medicines (pharmacy_id, category);

create index if not exists idx_medicines_name_lower
  on public.medicines (lower(name));

-- Public-safe view that never exposes internal stock_quantity
create or replace view public.public_medicines as
select
  id,
  pharmacy_id,
  name,
  brand_name,
  generic_name,
  manufacturer,
  category,
  availability,
  case when show_price then price_mrp else null end as price_mrp,
  show_price,
  pack_size,
  dosage_form,
  last_updated
from public.medicines;

-- 5. Inventory Updates (audit log)
create table if not exists public.inventory_updates (
  id uuid primary key default gen_random_uuid(),
  pharmacy_id uuid not null references public.pharmacies(id) on delete cascade,
  updated_at timestamptz not null default now(),
  medicines_updated_count integer not null default 0,
  changes jsonb not null default '[]'::jsonb,
  source text not null check (
    source in ('WhatsApp Stock Sheet', 'CSV Bulk Import', 'Manual Dashboard Edit')
  ),
  admin_name text not null,
  notes text
);

create index if not exists idx_inventory_updates_pharmacy_date
  on public.inventory_updates (pharmacy_id, updated_at desc);

-- Helper function checking whether current auth user is an admin for a pharmacy
create or replace function public.is_pharmacy_admin(target_pharmacy_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where id = auth.uid()
      and pharmacy_id = target_pharmacy_id
  );
$$;

-- Enable Row-Level Security on every table
alter table public.pharmacies enable row level security;
alter table public.pharmacists enable row level security;
alter table public.medicines enable row level security;
alter table public.inventory_updates enable row level security;
alter table public.admin_users enable row level security;

-- Public read access for transparency data
create policy "Public read pharmacies"
  on public.pharmacies for select
  using (true);

create policy "Public read pharmacists"
  on public.pharmacists for select
  using (true);

-- Grant read on public_medicines view to anon & authenticated roles
grant select on public.public_medicines to anon, authenticated;

-- Admin-only full access on pharmacies & pharmacists
create policy "Admin update pharmacies"
  on public.pharmacies for update
  using (public.is_pharmacy_admin(id))
  with check (public.is_pharmacy_admin(id));

create policy "Admin manage pharmacists"
  on public.pharmacists for all
  using (public.is_pharmacy_admin(pharmacy_id))
  with check (public.is_pharmacy_admin(pharmacy_id));

-- Strict admin-only access to raw medicines table (protects stock_quantity)
create policy "Admin read medicines"
  on public.medicines for select
  using (public.is_pharmacy_admin(pharmacy_id));

create policy "Admin write medicines"
  on public.medicines for insert
  with check (public.is_pharmacy_admin(pharmacy_id));

create policy "Admin update medicines"
  on public.medicines for update
  using (public.is_pharmacy_admin(pharmacy_id))
  with check (public.is_pharmacy_admin(pharmacy_id));

create policy "Admin delete medicines"
  on public.medicines for delete
  using (public.is_pharmacy_admin(pharmacy_id));

-- Strict admin-only access to inventory audit logs & admin_users
create policy "Admin read inventory updates"
  on public.inventory_updates for select
  using (public.is_pharmacy_admin(pharmacy_id));

create policy "Admin insert inventory updates"
  on public.inventory_updates for insert
  with check (public.is_pharmacy_admin(pharmacy_id));

create policy "Admin read self"
  on public.admin_users for select
  using (id = auth.uid());
