-- First-party site analytics for the public CIBA / TRU Generator site.
-- Anonymous session events only — no PII. Safe to re-run.

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null,
  event_type text not null,
  path text not null default '/',
  referrer text not null default '',
  title text not null default '',
  meta jsonb not null default '{}'::jsonb,
  ua text not null default '',
  screen text not null default ''
);

create index if not exists analytics_events_created_at_idx
  on public.analytics_events (created_at desc);

create index if not exists analytics_events_type_created_idx
  on public.analytics_events (event_type, created_at desc);

create index if not exists analytics_events_session_idx
  on public.analytics_events (session_id);

create index if not exists analytics_events_path_idx
  on public.analytics_events (path);

alter table public.analytics_events enable row level security;

drop policy if exists "analytics_events_staff_read" on public.analytics_events;
create policy "analytics_events_staff_read"
  on public.analytics_events for select to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid()
        and active = true
        and role in ('super_admin', 'editor', 'viewer')
    )
  );

-- Writes go through the main site API with the service role (bypasses RLS).
-- No anon insert policy on purpose — keeps the table off the public write surface.
