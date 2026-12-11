-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null,
  quality text not null default '',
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

create table if not exists public.legal_pages (
  slug text primary key check (slug in ('returns', 'privacy')),
  title text not null,
  content text not null,
  updated_at timestamptz not null default now()
);
insert into public.legal_pages (slug, title, content)
values
  ('returns', 'Returns & warranty policy', $policy$
## Returns and exchanges
Eligible products may be requested for return within 7 days of purchase. The item must be unused, in its original packaging, and accompanied by the purchase invoice. Customized products and certain hygiene-sensitive products are not returnable. Contact the store before bringing an item back so eligibility and next steps can be confirmed.

## Damaged or incorrect products
Report damage or an incorrect item within 48 hours of delivery, with clear photos and the purchase details. The store will inspect the issue and confirm whether repair, replacement or refund is appropriate.

## Warranty
Warranty coverage and duration depend on the product and its manufacturer. Where offered, it generally covers manufacturing or functional defects. Misuse, physical damage, improper installation and normal wear are generally excluded. Please retain the invoice and check the product/manufacturer warranty terms; the store can help with warranty enquiries.
$policy$),
  ('privacy', 'Privacy policy', $policy$
## Information we handle
If you create an account, Supabase authentication stores your verified phone number and account details. When an order is received or confirmed by WhatsApp/phone, authorized store administrators may record your name, phone number, delivery address, selected products and order total to manage the request.

## Cart, address and location
Your cart and typed delivery address are saved in this browser's local storage to support your shopping session. The site requests device location only after you choose "Use my current location". Location/address details are included in a WhatsApp message only when you choose to open WhatsApp for checkout.

## Payments and third parties
This website does not collect card, bank or UPI payment credentials. WhatsApp and Google Maps are external services that open only when you choose their links; their own privacy policies apply once you use them.

## Use, access and retention
Information is used to respond to enquiries, manage customer accounts and fulfil store requests. Access to customer records and orders is restricted by database policies to the customer and authorized store administrators. We retain information only as needed for these purposes and applicable accounting or legal requirements. To ask about your information or request deletion, contact the store; requests may be limited by legal obligations.
$policy$)
on conflict (slug) do nothing;

alter table public.products add column if not exists in_stock boolean not null default true;
alter table public.products add column if not exists sku text;
alter table public.products add column if not exists quality text not null default '';
alter table public.plumbers add column if not exists service_type text not null default 'plumber';
alter table public.plumbers add column if not exists rating numeric(2,1) not null default 0;
alter table public.plumbers add column if not exists reviews text default '';

update public.products
set sku = 'KS-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
where sku is null or btrim(sku) = '';

alter table public.products alter column sku set not null;
create unique index if not exists products_sku_unique_idx on public.products (lower(sku));

create or replace function public.assign_product_sku() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.sku is null or btrim(new.sku) = '' then
    new.sku := 'KS-' || upper(substr(replace(pg_catalog.gen_random_uuid()::text, '-', ''), 1, 12));
  else
    new.sku := upper(btrim(new.sku));
  end if;
  return new;
end;
$$;

drop trigger if exists products_assign_sku on public.products;
create trigger products_assign_sku
before insert or update of sku on public.products
for each row execute function public.assign_product_sku();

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
  user_id uuid references auth.users(id) on delete cascade,
  items jsonb not null,
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  delivery_fee numeric(12,2) not null default 0 check (delivery_fee >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  total numeric(12,2) not null check (total >= 0),
  customer_name text default '',
  customer_phone text default '',
  delivery_address text default '',
  status text not null default 'whatsapp_pending',
  payment_status text not null default 'Pending' check (payment_status in ('Pending', 'Paid')),
  bill_number text,
  bill_created_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.orders alter column user_id drop not null;
alter table public.orders add column if not exists subtotal numeric(12,2) not null default 0;
alter table public.orders add column if not exists delivery_fee numeric(12,2) not null default 0;
alter table public.orders add column if not exists discount numeric(12,2) not null default 0;
alter table public.orders add column if not exists customer_name text default '';
alter table public.orders add column if not exists customer_phone text default '';
alter table public.orders add column if not exists delivery_address text default '';
alter table public.orders add column if not exists payment_status text not null default 'Pending';
alter table public.orders add column if not exists bill_number text;
alter table public.orders add column if not exists bill_created_at timestamptz;
update public.orders set subtotal = total where subtotal = 0 and delivery_fee = 0 and discount = 0 and total > 0;
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.orders'::regclass and conname = 'orders_payment_status_check'
  ) then
    alter table public.orders add constraint orders_payment_status_check check (payment_status in ('Pending', 'Paid'));
  end if;
end;
$$;
create unique index if not exists orders_bill_number_unique_idx on public.orders (bill_number) where bill_number is not null;
create sequence if not exists public.bill_number_seq start 1;

alter table public.products enable row level security;
alter table public.plumbers enable row level security;
alter table public.storefront_settings enable row level security;
alter table public.legal_pages enable row level security;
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

drop policy if exists "Public can read legal pages" on public.legal_pages;
create policy "Public can read legal pages" on public.legal_pages for select to anon, authenticated using (true);
drop policy if exists "Admins manage legal pages" on public.legal_pages;
create policy "Admins manage legal pages" on public.legal_pages for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());
grant select on public.legal_pages to anon, authenticated;
grant insert, update, delete on public.legal_pages to authenticated;

drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders" on public.orders for select to authenticated using (auth.uid() = user_id or public.is_store_admin());
drop policy if exists "Customers create own orders" on public.orders;
create policy "Customers create own orders" on public.orders for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Admins create received orders" on public.orders;
create policy "Admins create received orders" on public.orders for insert to authenticated with check (public.is_store_admin());
drop policy if exists "Admins update orders" on public.orders;
create policy "Admins update orders" on public.orders for update to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create or replace function public.ensure_order_bill(p_order_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_bill_number text;
  v_bill_created_at timestamptz;
begin
  if not public.is_store_admin() then
    raise exception 'Admin access required';
  end if;

  select o.bill_number, o.bill_created_at
  into v_bill_number, v_bill_created_at
  from public.orders o
  where o.id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found';
  end if;

  if v_bill_number is null then
    v_bill_number := 'KSS/' || pg_catalog.to_char(pg_catalog.clock_timestamp(), 'YYYY') || '/' ||
      pg_catalog.lpad(pg_catalog.nextval('public.bill_number_seq'::regclass)::text, 4, '0');
    v_bill_created_at := pg_catalog.clock_timestamp();
    update public.orders
    set bill_number = v_bill_number, bill_created_at = v_bill_created_at
    where id = p_order_id;
  end if;

  return pg_catalog.jsonb_build_object('bill_number', v_bill_number, 'bill_created_at', v_bill_created_at);
end;
$$;
revoke all on function public.ensure_order_bill(uuid) from public;
grant execute on function public.ensure_order_bill(uuid) to authenticated;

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
