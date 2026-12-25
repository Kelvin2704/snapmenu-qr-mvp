-- SnapMenu QR — Minimum Viable Postgres Schema + RLS Policies
-- Chạy script này trong Supabase SQL Editor

create extension if not exists pgcrypto;

-- 1. Cửa hàng
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text unique not null,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Danh mục món / dịch vụ
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  sort_order int not null default 0
);

-- 3. Món / Dịch vụ
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete cascade,
  name text not null,
  price text not null,
  description text,
  is_available boolean not null default true,
  sort_order int not null default 0
);

-- Indexes tối ưu truy vấn trang public /m/[slug] và editor
create index if not exists idx_shops_slug on public.shops (slug);
create index if not exists idx_shops_owner on public.shops (owner_id);
create index if not exists idx_categories_shop on public.categories (shop_id, sort_order);
create index if not exists idx_items_category on public.items (category_id, sort_order);

-- Bật Row Level Security (RLS)
alter table public.shops enable row level security;
alter table public.categories enable row level security;
alter table public.items enable row level security;

-- Public Read: Ai cũng có thể xem menu công khai qua /m/[slug]
create policy "Public can read shops"
  on public.shops for select
  using (true);

create policy "Public can read categories"
  on public.categories for select
  using (true);

create policy "Public can read items"
  on public.items for select
  using (true);

-- Owner Write: Chỉ chủ sở hữu mới được thêm/sửa/xóa cửa hàng của mình
create policy "Owners can insert own shops"
  on public.shops for insert
  with check (auth.uid() = owner_id);

create policy "Owners can update own shops"
  on public.shops for update
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy "Owners can delete own shops"
  on public.shops for delete
  using (auth.uid() = owner_id);

create policy "Owners can manage own categories"
  on public.categories for all
  using (
    exists (
      select 1 from public.shops s
      where s.id = categories.shop_id and s.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.shops s
      where s.id = categories.shop_id and s.owner_id = auth.uid()
    )
  );

create policy "Owners can manage own items"
  on public.items for all
  using (
    exists (
      select 1 from public.categories c
      join public.shops s on s.id = c.shop_id
      where c.id = items.category_id and s.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.categories c
      join public.shops s on s.id = c.shop_id
      where c.id = items.category_id and s.owner_id = auth.uid()
    )
  );
