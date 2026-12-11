-- ============================================================
--  Naincy Portfolio — Supabase setup
--  Run this ONCE:
--    Supabase Dashboard -> SQL Editor -> New query -> paste -> Run
--  Safe to run again (it does not delete anything).
-- ============================================================

-- ------------------------------------------------------------
-- 1) Table that holds ALL website information
--    (profile / hero, about, education, skills, contact, settings)
--    key = section name, value = the JSON data of that section
-- ------------------------------------------------------------
create table if not exists public.site_content (
  key        text primary key,
  value      jsonb   not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

grant usage on schema public to anon, authenticated;
grant select on table public.site_content to anon;
grant select, insert, update, delete on table public.site_content to authenticated;

alter table public.site_content enable row level security;

-- website visitors can read it
drop policy if exists "public read site_content" on public.site_content;
create policy "public read site_content"
  on public.site_content for select
  to anon
  using (true);

-- the logged-in admin can do everything
drop policy if exists "admin all site_content" on public.site_content;
create policy "admin all site_content"
  on public.site_content for all
  to authenticated
  using (true) with check (true);

-- ------------------------------------------------------------
-- 2) FIX: the website could not read the projects table
--    (error: permission denied for table projects)
-- ------------------------------------------------------------
grant select on table public.projects to anon;
grant select, insert, update, delete on table public.projects to authenticated;
alter table public.projects enable row level security;

drop policy if exists "public read projects" on public.projects;
create policy "public read projects"
  on public.projects for select
  to anon
  using (true);

-- admin (logged in) can manage projects
drop policy if exists "admin all projects" on public.projects;
create policy "admin all projects"
  on public.projects for all
  to authenticated
  using (true) with check (true);

-- realtime: added projects ko open website/admin me turant dikhane ke liye
alter table public.projects replica identity full;
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'projects'
  ) then
    alter publication supabase_realtime add table public.projects;
  end if;
end $$;

-- ------------------------------------------------------------
-- 3) FIX: website visitors must be able to send contact messages
-- ------------------------------------------------------------
grant insert on table public.messages to anon;
grant select, delete on table public.messages to authenticated;
alter table public.messages enable row level security;

drop policy if exists "public send messages" on public.messages;
create policy "public send messages"
  on public.messages for insert
  to anon
  with check (true);

drop policy if exists "admin read messages" on public.messages;
create policy "admin read messages"
  on public.messages for select
  to authenticated
  using (true);

drop policy if exists "admin delete messages" on public.messages;
create policy "admin delete messages"
  on public.messages for delete
  to authenticated
  using (true);

-- ------------------------------------------------------------
-- 4) Project screenshots storage bucket (upload + public read)
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('project-images', 'project-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public read project images" on storage.objects;
create policy "public read project images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'project-images');

drop policy if exists "admin manage project images" on storage.objects;
create policy "admin manage project images"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'project-images') with check (bucket_id = 'project-images');

-- ------------------------------------------------------------
-- 4b) Blog cover images bucket (Pixabay downloads -> public URL)
-- ------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('blog-covers', 'blog-covers', true)
on conflict (id) do update set public = true;

drop policy if exists "public read blog covers" on storage.objects;
create policy "public read blog covers"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'blog-covers');

drop policy if exists "admin manage blog covers" on storage.objects;
create policy "admin manage blog covers"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'blog-covers') with check (bucket_id = 'blog-covers');

-- ------------------------------------------------------------
-- 5) Blog posts (blog.html)
-- ------------------------------------------------------------
create table if not exists public.posts (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  title        text not null,
  excerpt      text,
  content      text not null default '',
  cover_url    text,
  tags         text[] not null default '{}',
  status       text not null default 'published' check (status in ('draft','scheduled','published')),
  published_at timestamptz not null default now(),
  created_at   timestamptz not null default now()
);

-- blog ke extra fields (category, SEO, FAQs, author) — pehle se maujood ho to chhod dete hain
alter table public.posts add column if not exists category text;
alter table public.posts add column if not exists image_alt text;
alter table public.posts add column if not exists author_name text not null default 'Naincy Dhull';
alter table public.posts add column if not exists meta_title text;
alter table public.posts add column if not exists meta_description text;
alter table public.posts add column if not exists faqs jsonb not null default '[]'::jsonb;
alter table public.posts add column if not exists updated_at timestamptz not null default now();
alter table public.posts add column if not exists focus_keyword text;
alter table public.posts add column if not exists experience_notes text[] not null default '{}';
alter table public.posts add column if not exists target_reader text;
alter table public.posts add column if not exists language text not null default 'English';
alter table public.posts add column if not exists noindex boolean not null default false;
alter table public.posts add column if not exists facts_checked boolean not null default false;
alter table public.posts add column if not exists facts_to_check jsonb not null default '[]'::jsonb;
alter table public.posts add column if not exists scheduled_at timestamptz;
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.posts'::regclass and contype = 'c'
      and pg_get_constraintdef(oid) like '%status%'
  loop
    execute format('alter table public.posts drop constraint %I', c.conname);
  end loop;
  alter table public.posts add constraint posts_status_check
    check (status in ('draft','scheduled','published'));
end $$;

grant select on table public.posts to anon;
grant select, insert, update, delete on table public.posts to authenticated;
alter table public.posts enable row level security;

-- visitors can read published posts only
drop policy if exists "public read posts" on public.posts;
create policy "public read posts"
  on public.posts for select
  to anon
  using (status = 'published');

-- the logged-in admin can do everything (including drafts)
drop policy if exists "admin all posts" on public.posts;
create policy "admin all posts"
  on public.posts for all
  to authenticated
  using (true) with check (true);

-- ------------------------------------------------------------
-- Done. Quick check (optional):
--   select key, updated_at from public.site_content;
--   select title, status, published_at from public.posts;
-- ------------------------------------------------------------
