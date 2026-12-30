-- ============================================================================
-- Manju Boutique — Supabase Database, RLS & Storage Setup
-- Run this entire script in your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Create Enquiries Table
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  interest text not null,
  message text not null,
  status text not null default 'New' check (status in ('New', 'Contacted', 'Completed')),
  created_at timestamptz not null default now()
);

-- 2. Create Products Table
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Traditional', 'Bridal', 'Designer', 'Modern', 'Aari Work')),
  description text not null,
  price numeric(10, 2) not null check (price >= 0),
  image_url text not null,
  created_at timestamptz not null default now()
);

-- 3. Enable Row Level Security (RLS)
alter table public.enquiries enable row level security;
alter table public.products enable row level security;

-- 4. RLS Policies for Enquiries
-- Anyone (customers) can submit an enquiry
create policy "Allow public insert on enquiries"
  on public.enquiries
  for insert
  to anon, authenticated
  with check (true);

-- Only authenticated admins can view, update, or delete enquiries
create policy "Allow authenticated select on enquiries"
  on public.enquiries
  for select
  to authenticated
  using (true);

create policy "Allow authenticated update on enquiries"
  on public.enquiries
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Allow authenticated delete on enquiries"
  on public.enquiries
  for delete
  to authenticated
  using (true);

-- 5. RLS Policies for Products
-- Anyone can view boutique products in the gallery
create policy "Allow public select on products"
  on public.products
  for select
  to anon, authenticated
  using (true);

-- Only authenticated admins can add, edit, or delete products
create policy "Allow authenticated insert on products"
  on public.products
  for insert
  to authenticated
  with check (true);

create policy "Allow authenticated update on products"
  on public.products
  for update
  to authenticated
  using (true)
  with check (true);

create policy "Allow authenticated delete on products"
  on public.products
  for delete
  to authenticated
  using (true);

-- 6. Storage Bucket for Product Images
insert into storage.buckets (id, name, public)
values ('boutique-images', 'boutique-images', true)
on conflict (id) do nothing;

-- Storage Policies: Public read, Authenticated upload/update/delete
create policy "Public read access for boutique-images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'boutique-images');

create policy "Authenticated upload for boutique-images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'boutique-images');

create policy "Authenticated update for boutique-images"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'boutique-images');

create policy "Authenticated delete for boutique-images"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'boutique-images');
