-- TRU Generator announcements (title, text, optional image).
-- Safe to re-run.

create table if not exists public.generator_announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  image_path text,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists generator_announcements_published_sort_idx
  on public.generator_announcements (published, sort_order desc, created_at desc);

drop trigger if exists generator_announcements_updated on public.generator_announcements;
create trigger generator_announcements_updated
  before update on public.generator_announcements
  for each row execute function public.set_updated_at();

alter table public.generator_announcements enable row level security;

drop policy if exists "generator_announcements_public_read" on public.generator_announcements;
create policy "generator_announcements_public_read"
  on public.generator_announcements for select to anon, authenticated
  using (published = true or public.is_staff());

drop policy if exists "generator_announcements_staff_write" on public.generator_announcements;
create policy "generator_announcements_staff_write"
  on public.generator_announcements for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());
