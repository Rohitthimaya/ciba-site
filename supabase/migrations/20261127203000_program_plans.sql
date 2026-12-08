-- Program plans uploaded by staff, plus the extra event fields the calendar and posters need.
-- Safe to re-run.

create table if not exists public.program_plans (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  filename text not null,
  storage_path text,
  raw_text text,
  summary jsonb not null default '{}'::jsonb,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.events
  add column if not exists plan_id uuid references public.program_plans (id) on delete cascade,
  add column if not exists slug text,
  add column if not exists register_url text,
  add column if not exists details jsonb not null default '{}'::jsonb;

create unique index if not exists events_slug_key on public.events (slug) where slug is not null;

drop trigger if exists program_plans_updated on public.program_plans;
create trigger program_plans_updated before update on public.program_plans
  for each row execute function public.set_updated_at();

alter table public.program_plans enable row level security;

drop policy if exists "program_plans_staff_read" on public.program_plans;
create policy "program_plans_staff_read"
  on public.program_plans for select to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and active = true
        and role in ('super_admin', 'editor', 'viewer')
    )
  );

drop policy if exists "program_plans_staff_write" on public.program_plans;
create policy "program_plans_staff_write"
  on public.program_plans for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

insert into storage.buckets (id, name, public)
values ('program-plans', 'program-plans', false)
on conflict (id) do nothing;

drop policy if exists "program_plans_bucket_read" on storage.objects;
create policy "program_plans_bucket_read"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'program-plans'
    and exists (
      select 1 from public.profiles
      where id = auth.uid()
        and active = true
        and role in ('super_admin', 'editor', 'viewer')
    )
  );

drop policy if exists "program_plans_bucket_write" on storage.objects;
create policy "program_plans_bucket_write"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'program-plans' and public.is_staff());

drop policy if exists "program_plans_bucket_update" on storage.objects;
create policy "program_plans_bucket_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'program-plans' and public.is_staff());

drop policy if exists "program_plans_bucket_delete" on storage.objects;
create policy "program_plans_bucket_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'program-plans' and public.is_staff());
