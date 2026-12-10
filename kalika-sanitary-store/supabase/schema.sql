-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(12,2) not null check (price >= 0),
  description text default '',
  image text default '',
  featured boolean not null default false,
  in_stock boolean not null default true,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.plumbers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  area text default '',
  speciality text default 'Plumbing & fitting',
  experience text default '',
  service_type text not null default 'plumber' check (service_type in ('plumber', 'interior', 'property_dealer')),
  rating numeric(2,1) not null default 0 check (rating >= 0 and rating <= 5),
  reviews text default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.storefront_settings (
  id text primary key check (id = 'storefront'),
  settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.storefront_settings (id, settings)
values ('storefront', '{"showLoginButton":false,"showSearchButton":true,"showCartButton":true,"showHomeHeading":true,"showProducts":true,"showOffers":true,"showProfessionalServices":true}'::jsonb)
on conflict (id) do nothing;

alter table public.products add column if not exists in_stock boolean not null default true;
alter table public.plumbers add column if not exists service_type text not null default 'plumber';
alter table public.plumbers add column if not exists rating numeric(2,1) not null default 0;
alter table public.plumbers add column if not exists reviews text default '';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'plumbers_service_type_check' and conrelid = 'public.plumbers'::regclass) then
    alter table public.plumbers add constraint plumbers_service_type_check check (service_type in ('plumber', 'interior', 'property_dealer'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'plumbers_rating_check' and conrelid = 'public.plumbers'::regclass) then
    alter table public.plumbers add constraint plumbers_rating_check check (rating >= 0 and rating <= 5);
  end if;
end;
$$;

create table if not exists public.customer_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('fixed', 'percent')),
  discount_value numeric(12,2) not null check (discount_value > 0 and (discount_type <> 'percent' or discount_value <= 100)),
  minimum_order numeric(12,2) not null default 0 check (minimum_order >= 0),
  expires_at date not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  items jsonb not null,
  total numeric(12,2) not null check (total >= 0),
  status text not null default 'whatsapp_pending',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;
alter table public.plumbers enable row level security;
alter table public.storefront_settings enable row level security;
alter table public.orders enable row level security;
alter table public.customer_profiles enable row level security;
alter table public.coupons enable row level security;

-- Admin role must be set in auth.users.app_metadata by a trusted Supabase admin.
create or replace function public.is_store_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select using (active = true or public.is_store_admin());
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "Public can read active plumbers" on public.plumbers;
drop policy if exists "Signed-in customers can read active plumbers" on public.plumbers;
create policy "Public can read active plumbers" on public.plumbers for select using (active = true or public.is_store_admin());
drop policy if exists "Admins manage plumbers" on public.plumbers;
create policy "Admins manage plumbers" on public.plumbers for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "Public can read storefront settings" on public.storefront_settings;
create policy "Public can read storefront settings" on public.storefront_settings for select using (id = 'storefront');
drop policy if exists "Admins manage storefront settings" on public.storefront_settings;
create policy "Admins manage storefront settings" on public.storefront_settings for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders" on public.orders for select to authenticated using (auth.uid() = user_id or public.is_store_admin());
drop policy if exists "Customers create own orders" on public.orders;
create policy "Customers create own orders" on public.orders for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

drop policy if exists "Customers read own profile" on public.customer_profiles;
create policy "Customers read own profile" on public.customer_profiles for select to authenticated using (auth.uid() = id or public.is_store_admin());
drop policy if exists "Customers create own profile" on public.customer_profiles;
create policy "Customers create own profile" on public.customer_profiles for insert to authenticated with check (auth.uid() = id and nullif(auth.jwt() ->> 'phone', '') = phone);
drop policy if exists "Customers update own profile" on public.customer_profiles;
create policy "Customers update own profile" on public.customer_profiles for update to authenticated using ((auth.uid() = id and nullif(auth.jwt() ->> 'phone', '') is not null) or public.is_store_admin()) with check ((auth.uid() = id and nullif(auth.jwt() ->> 'phone', '') = phone) or public.is_store_admin());

drop policy if exists "Public can read active coupons" on public.coupons;
create policy "Public can read active coupons" on public.coupons for select using (active = true and expires_at >= current_date or public.is_store_admin());
drop policy if exists "Admins manage coupons" on public.coupons;
create policy "Admins manage coupons" on public.coupons for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

-- Optional: sample products are intentionally not inserted; add real stock/prices from Admin.

-- Promotional banners / offers managed from the Admin dashboard
create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text default '',
  discount_text text default 'SPECIAL OFFER',
  code text default '',
  image text default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.offers enable row level security;
drop policy if exists "Public can read active offers" on public.offers;
create policy "Public can read active offers" on public.offers for select using (active = true or public.is_store_admin());
drop policy if exists "Admins manage offers" on public.offers;
create policy "Admins manage offers" on public.offers for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

-- Product photos use a public-read bucket; only trusted admins can upload or remove files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images" on storage.objects for select using (bucket_id = 'product-images');
drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.is_store_admin());
drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.is_store_admin()) with check (bucket_id = 'product-images' and public.is_store_admin());
drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.is_store_admin());
