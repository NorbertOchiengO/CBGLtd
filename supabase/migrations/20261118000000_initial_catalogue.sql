begin;

create or replace function public.cbg_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 100),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 1 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  short_description text not null default '',
  description text not null default '',
  images text[] not null default '{}',
  specifications jsonb not null default '{}'::jsonb check (jsonb_typeof(specifications) = 'object'),
  availability_status text not null default 'unconfirmed' check (availability_status in ('unconfirmed', 'available', 'limited', 'unavailable')),
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key (product_id, category_id)
);

create table if not exists public.catalog_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null check (length(btrim(customer_name)) between 2 and 120),
  company_name text check (company_name is null or length(btrim(company_name)) <= 160),
  email text not null check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone text not null check (length(btrim(phone)) between 5 and 40),
  product_id uuid references public.products(id) on delete set null,
  quantity text check (quantity is null or length(btrim(quantity)) <= 120),
  message text not null check (length(btrim(message)) between 10 and 5000),
  status text not null default 'new' check (status in ('new', 'in_progress', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists products_public_updated_idx on public.products (updated_at desc) where is_published;
create index if not exists products_featured_updated_idx on public.products (updated_at desc) where is_published and is_featured;
create index if not exists categories_active_name_idx on public.categories (name) where is_active;
create index if not exists product_categories_category_idx on public.product_categories (category_id, product_id);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

create or replace function public.is_catalog_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.catalog_admins as admin_user
    where admin_user.user_id = (select auth.uid()) and admin_user.is_active
  );
$$;

revoke all on function public.is_catalog_admin() from public;
grant execute on function public.is_catalog_admin() to anon, authenticated;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.catalog_admins enable row level security;
alter table public.enquiries enable row level security;

grant select on public.categories, public.products, public.product_categories to anon, authenticated;
grant insert, update, delete on public.categories, public.products, public.product_categories to authenticated;
grant select on public.catalog_admins to authenticated;
grant insert (customer_name, company_name, email, phone, product_id, quantity, message) on public.enquiries to anon, authenticated;
grant select, update on public.enquiries to authenticated;

drop policy if exists categories_read_active_or_admin on public.categories;
drop policy if exists categories_insert_admin on public.categories;
drop policy if exists categories_update_admin on public.categories;
drop policy if exists categories_delete_admin on public.categories;
drop policy if exists products_read_published_or_admin on public.products;
drop policy if exists products_insert_admin on public.products;
drop policy if exists products_update_admin on public.products;
drop policy if exists products_delete_admin on public.products;
drop policy if exists product_categories_read_public_or_admin on public.product_categories;
drop policy if exists product_categories_insert_admin on public.product_categories;
drop policy if exists product_categories_update_admin on public.product_categories;
drop policy if exists product_categories_delete_admin on public.product_categories;
drop policy if exists catalog_admins_read_self on public.catalog_admins;
drop policy if exists enquiries_public_submit on public.enquiries;
drop policy if exists enquiries_admin_read on public.enquiries;
drop policy if exists enquiries_admin_update on public.enquiries;

create policy categories_read_active_or_admin on public.categories for select to anon, authenticated
  using (is_active or (select public.is_catalog_admin()));
create policy categories_insert_admin on public.categories for insert to authenticated
  with check ((select public.is_catalog_admin()));
create policy categories_update_admin on public.categories for update to authenticated
  using ((select public.is_catalog_admin())) with check ((select public.is_catalog_admin()));
create policy categories_delete_admin on public.categories for delete to authenticated
  using ((select public.is_catalog_admin()));

create policy products_read_published_or_admin on public.products for select to anon, authenticated
  using (is_published or (select public.is_catalog_admin()));
create policy products_insert_admin on public.products for insert to authenticated
  with check ((select public.is_catalog_admin()));
create policy products_update_admin on public.products for update to authenticated
  using ((select public.is_catalog_admin())) with check ((select public.is_catalog_admin()));
create policy products_delete_admin on public.products for delete to authenticated
  using ((select public.is_catalog_admin()));

create policy product_categories_read_public_or_admin on public.product_categories for select to anon, authenticated
  using (
    exists (select 1 from public.products as product where product.id = product_id and product.is_published)
    or (select public.is_catalog_admin())
  );
create policy product_categories_insert_admin on public.product_categories for insert to authenticated
  with check ((select public.is_catalog_admin()));
create policy product_categories_update_admin on public.product_categories for update to authenticated
  using ((select public.is_catalog_admin())) with check ((select public.is_catalog_admin()));
create policy product_categories_delete_admin on public.product_categories for delete to authenticated
  using ((select public.is_catalog_admin()));

create policy catalog_admins_read_self on public.catalog_admins for select to authenticated
  using (user_id = (select auth.uid()) and is_active);

create policy enquiries_public_submit on public.enquiries for insert to anon, authenticated
  with check (
    length(btrim(customer_name)) between 2 and 120
    and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    and length(btrim(phone)) between 5 and 40
    and length(btrim(message)) between 10 and 5000
    and (product_id is null or exists (
      select 1 from public.products as product where product.id = product_id and product.is_published
    ))
  );
create policy enquiries_admin_read on public.enquiries for select to authenticated
  using ((select public.is_catalog_admin()));
create policy enquiries_admin_update on public.enquiries for update to authenticated
  using ((select public.is_catalog_admin())) with check ((select public.is_catalog_admin()));

drop trigger if exists categories_updated_at on public.categories;
create trigger categories_updated_at before update on public.categories
  for each row execute function public.cbg_set_updated_at();
drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function public.cbg_set_updated_at();

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cbg-product-images', 'cbg-product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
grant select on storage.objects to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;
drop policy if exists cbg_product_images_public_read on storage.objects;
drop policy if exists cbg_product_images_admin_insert on storage.objects;
drop policy if exists cbg_product_images_admin_update on storage.objects;
drop policy if exists cbg_product_images_admin_delete on storage.objects;

create policy cbg_product_images_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'cbg-product-images');
create policy cbg_product_images_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'cbg-product-images' and (select public.is_catalog_admin()));
create policy cbg_product_images_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'cbg-product-images' and (select public.is_catalog_admin()))
  with check (bucket_id = 'cbg-product-images' and (select public.is_catalog_admin()));
create policy cbg_product_images_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'cbg-product-images' and (select public.is_catalog_admin()));

grant select, insert on public.catalog_admins to service_role;

insert into public.categories (name, slug, description, image_url) values
  ('Adhesives', 'adhesives', 'Proposed catalogue category; description to be confirmed.', '/images/adhesives.png'),
  ('Footwear Materials', 'footwear-materials', 'Proposed catalogue category; description to be confirmed.', '/images/footwear-soles.png'),
  ('Textile Supplies', 'textile-supplies', 'Proposed catalogue category; description to be confirmed.', '/images/industrial-threads.png'),
  ('Rubber & Flooring', 'rubber-flooring', 'Proposed catalogue category; description to be confirmed.', '/images/rubber-flooring.png'),
  ('Automotive Materials', 'automotive-materials', 'Proposed catalogue category; description to be confirmed.', '/images/rubber-flooring.png'),
  ('Industrial Materials', 'industrial-materials', 'Proposed catalogue category; description to be confirmed.', '/images/materials-warehouse.png')
on conflict (slug) do nothing;

insert into public.products (name, slug, short_description, description, images, availability_status, is_featured, is_published) values
  ('Special Adhesives', 'special-adhesives', 'Illustrative demonstration item; details and availability are not confirmed.', 'This sample listing is based on a product name supplied for the project. Product description, specifications, and availability require confirmation from CBG Industries.', array['/images/adhesives.png'], 'unconfirmed', true, true),
  ('Soles', 'soles', 'Illustrative demonstration item; details and availability are not confirmed.', 'This sample listing preserves the product name supplied for the project. Product description, specifications, and availability require confirmation from CBG Industries.', array['/images/footwear-soles.png'], 'unconfirmed', true, true),
  ('Sewing Threads', 'sewing-threads', 'Illustrative demonstration item; details and availability are not confirmed.', 'This sample listing is based on a product name supplied for the project. Product description, specifications, and availability require confirmation from CBG Industries.', array['/images/industrial-threads.png'], 'unconfirmed', true, true),
  ('Relreading Materials', 'relreading-materials', 'Illustrative demonstration item; terminology and details require client confirmation.', 'The supplied name is preserved exactly as provided. Its intended meaning, category, specifications, and availability require confirmation from CBG Industries.', array['/images/materials-warehouse.png'], 'unconfirmed', false, true),
  ('Gym Mats', 'gym-mats', 'Illustrative demonstration item; details and availability are not confirmed.', 'This sample listing is based on a product name supplied for the project. Product description, specifications, and availability require confirmation from CBG Industries.', array['/images/rubber-flooring.png'], 'unconfirmed', true, true),
  ('Car Mats', 'car-mats', 'Illustrative demonstration item; details and availability are not confirmed.', 'This sample listing is based on a product name supplied for the project. Product description, specifications, and availability require confirmation from CBG Industries.', array['/images/rubber-flooring.png'], 'unconfirmed', false, true),
  ('Office Mats', 'office-mats', 'Illustrative demonstration item; details and availability are not confirmed.', 'This sample listing is based on a product name supplied for the project. Product description, specifications, and availability require confirmation from CBG Industries.', array['/images/rubber-flooring.png'], 'unconfirmed', false, true),
  ('Anti-slip Mats', 'anti-slip-mats', 'Illustrative demonstration item; details and availability are not confirmed.', 'This sample listing is based on a product name supplied for the project. Product description, specifications, and availability require confirmation from CBG Industries.', array['/images/rubber-flooring.png'], 'unconfirmed', false, true),
  ('Mounting', 'mounting', 'Illustrative demonstration item; terminology and details require client confirmation.', 'The supplied name is preserved exactly as provided. Its intended meaning, category, specifications, and availability require confirmation from CBG Industries.', array['/images/materials-warehouse.png'], 'unconfirmed', false, true),
  ('Roller Rubbering', 'roller-rubbering', 'Illustrative demonstration item; terminology and details require client confirmation.', 'The supplied name is preserved exactly as provided. Its intended meaning, category, specifications, and availability require confirmation from CBG Industries.', array['/images/rubber-flooring.png'], 'unconfirmed', false, true),
  ('Gym Rolls', 'gym-rolls', 'Illustrative demonstration item; details and availability are not confirmed.', 'This sample listing is based on a product name supplied for the project. Product description, specifications, and availability require confirmation from CBG Industries.', array['/images/rubber-flooring.png'], 'unconfirmed', false, true)
on conflict (slug) do nothing;

insert into public.product_categories (product_id, category_id)
select product.id, category.id
from (values
  ('special-adhesives', 'adhesives'),
  ('soles', 'footwear-materials'),
  ('sewing-threads', 'textile-supplies'),
  ('gym-mats', 'rubber-flooring'),
  ('car-mats', 'automotive-materials'),
  ('office-mats', 'rubber-flooring'),
  ('anti-slip-mats', 'rubber-flooring'),
  ('gym-rolls', 'rubber-flooring')
) as mapping(product_slug, category_slug)
join public.products as product on product.slug = mapping.product_slug
join public.categories as category on category.slug = mapping.category_slug
on conflict (product_id, category_id) do nothing;

commit;
