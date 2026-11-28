-- Registrations collected from each session page.
-- Questions: name, email, business idea, and consent to stay informed.
-- Safe to re-run.

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events (id) on delete set null,
  event_title text not null default '',
  event_tag text not null default '',
  event_start timestamptz,
  name text not null,
  email text not null,
  business_idea text not null default '',
  consent boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists event_registrations_event_id_idx
  on public.event_registrations (event_id);

create index if not exists event_registrations_created_at_idx
  on public.event_registrations (created_at desc);

alter table public.event_registrations enable row level security;

drop policy if exists "event_registrations_staff_read" on public.event_registrations;
create policy "event_registrations_staff_read"
  on public.event_registrations for select to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and active = true
        and role in ('super_admin', 'editor', 'viewer')
    )
  );
