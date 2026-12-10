-- MAS TECH — schema, RLS and storage
-- Run once in Supabase SQL Editor (project: mas-tech).

-- ============ Helpers ============

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============ Tables ============

-- Only the admin's auth user id lives here. Not readable by the public.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- The two companies are fixed (mastech, elalamia): admin can only UPDATE them.
create table public.companies (
  id text primary key check (id in ('mastech', 'elalamia')),
  name text not null,
  tagline_ar text not null default '',
  tagline_en text not null default '',
  headline_ar text not null default '',
  headline_en text not null default '',
  highlight_ar text not null default '',
  highlight_en text not null default '',
  intro_ar text not null default '',
  intro_en text not null default '',
  about_ar text not null default '',
  about_en text not null default '',
  address_ar text not null default '',
  address_en text not null default '',
  -- International format without "+", e.g. 201009359512 (admin types 010..., UI converts)
  phone text not null check (phone ~ '^20[0-9]{9,10}$'),
  whatsapp text not null check (whatsapp ~ '^201[0125][0-9]{8}$'),
  email text not null default '',
  map_lat double precision check (map_lat between -90 and 90),
  map_lng double precision check (map_lng between -180 and 180),
  facebook_url text,
  instagram_url text,
  brands text[] not null default '{}',
  updated_at timestamptz not null default now(),
  -- lat/lng are both set or both empty
  check ((map_lat is null) = (map_lng is null))
);

create table public.stats (
  id uuid primary key default gen_random_uuid(),
  company_id text not null references public.companies (id) on delete cascade,
  value text not null,
  label_ar text not null default '',
  label_en text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  company_id text not null references public.companies (id) on delete cascade,
  icon text not null default 'check',
  title_ar text not null default '',
  title_en text not null default '',
  text_ar text not null default '',
  text_en text not null default '',
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  company_id text not null references public.companies (id) on delete cascade,
  title_ar text not null default '',
  title_en text not null default '',
  category_ar text not null default '',
  category_en text not null default '',
  -- Path inside the "project-images" bucket, e.g. mastech/1f2e....webp (null = no photo)
  image_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index stats_company_order_idx on public.stats (company_id, sort_order);
create index services_company_order_idx on public.services (company_id, sort_order);
create index projects_company_order_idx on public.projects (company_id, sort_order);

-- ============ updated_at triggers ============

create trigger companies_updated_at before update on public.companies
  for each row execute function public.set_updated_at();
create trigger stats_updated_at before update on public.stats
  for each row execute function public.set_updated_at();
create trigger services_updated_at before update on public.services
  for each row execute function public.set_updated_at();
create trigger projects_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

-- ============ is_admin() ============

-- security definer: can read public.admins even though the table has no public policies.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ============ Grants (explicit, in case the project doesn't auto-grant) ============

revoke all on public.admins from anon, authenticated;

grant select on public.companies, public.stats, public.services, public.projects to anon, authenticated;
grant update on public.companies to authenticated;
grant insert, update, delete on public.stats, public.services, public.projects to authenticated;

-- ============ RLS ============

alter table public.admins enable row level security;
alter table public.companies enable row level security;
alter table public.stats enable row level security;
alter table public.services enable row level security;
alter table public.projects enable row level security;

-- admins: RLS on with NO policies => nobody can read/write it through the API.

-- companies: public read, admin update only (no insert / delete for anyone)
create policy "companies: public read" on public.companies
  for select to anon, authenticated using (true);
create policy "companies: admin update" on public.companies
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- stats
create policy "stats: public read" on public.stats
  for select to anon, authenticated using (true);
create policy "stats: admin insert" on public.stats
  for insert to authenticated with check ((select public.is_admin()));
create policy "stats: admin update" on public.stats
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "stats: admin delete" on public.stats
  for delete to authenticated using ((select public.is_admin()));

-- services
create policy "services: public read" on public.services
  for select to anon, authenticated using (true);
create policy "services: admin insert" on public.services
  for insert to authenticated with check ((select public.is_admin()));
create policy "services: admin update" on public.services
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "services: admin delete" on public.services
  for delete to authenticated using ((select public.is_admin()));

-- projects
create policy "projects: public read" on public.projects
  for select to anon, authenticated using (true);
create policy "projects: admin insert" on public.projects
  for insert to authenticated with check ((select public.is_admin()));
create policy "projects: admin update" on public.projects
  for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "projects: admin delete" on public.projects
  for delete to authenticated using ((select public.is_admin()));

-- ============ Storage: project-images ============

-- Public bucket: anyone can view images by their public URL.
-- Images only (jpg/png/webp), max 5 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-images', 'project-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- No public SELECT policy: public URLs work without it, and this stops anyone from listing the files.
-- The admin needs SELECT to delete/replace files.
create policy "project-images: admin select" on storage.objects
  for select to authenticated
  using (bucket_id = 'project-images' and (select public.is_admin()));

create policy "project-images: admin insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'project-images'
    and (storage.foldername(name))[1] in ('mastech', 'elalamia')
    and (select public.is_admin())
  );

create policy "project-images: admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'project-images' and (select public.is_admin()))
  with check (
    bucket_id = 'project-images'
    and (storage.foldername(name))[1] in ('mastech', 'elalamia')
    and (select public.is_admin())
  );

create policy "project-images: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'project-images' and (select public.is_admin()));
