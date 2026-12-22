-- Waitlist registrations table & least-privilege RLS
create table if not exists public.waitlist_registrations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  signup_timestamp timestamptz not null default now(),
  signup_source text not null default '',
  utm_source text not null default '',
  utm_medium text not null default '',
  utm_campaign text not null default '',
  landing_path text not null default '',
  marketing_consent boolean not null default false,
  consent_text_version text not null default 'v1-2026-12',
  consent_at timestamptz,
  registration_status text not null default 'registered',
  welcome_email_sent_at timestamptz,
  welcome_email_claimed_at timestamptz,
  country text not null default '',
  experience text not null default '',
  markets text not null default '',
  goal text not null default '',
  involvement text not null default '',
  whatsapp text not null default '',
  whatsapp_ok boolean not null default false,
  updated_at timestamptz not null default now(),

  constraint waitlist_registrations_email_key unique (email),
  constraint waitlist_name_len_chk check (char_length(trim(name)) between 1 and 80),
  constraint waitlist_email_format_chk check (
    char_length(email) between 3 and 254
    and email = lower(trim(email))
  ),
  constraint waitlist_status_chk check (
    registration_status in ('registered', 'profile_completed', 'invited', 'active', 'unsubscribed')
  ),
  constraint waitlist_experience_chk check (experience in ('', 'none', 'lt1', '1to3', '3plus')),
  constraint waitlist_goal_chk check (goal in ('', 'learn', 'software', 'both')),
  constraint waitlist_involvement_chk check (involvement in ('', 'learn', 'share', 'shape')),
  constraint waitlist_markets_len_chk check (char_length(markets) <= 120),
  constraint waitlist_whatsapp_consent_chk check (whatsapp = '' or whatsapp_ok = true)
);

alter table public.waitlist_registrations enable row level security;
alter table public.waitlist_registrations force row level security;

revoke all on table public.waitlist_registrations from public, anon, authenticated;
grant insert (
  name,
  email,
  signup_source,
  utm_source,
  utm_medium,
  utm_campaign,
  landing_path,
  marketing_consent,
  consent_text_version,
  consent_at
) on table public.waitlist_registrations to anon, authenticated;

grant all privileges on table public.waitlist_registrations to service_role;

create policy waitlist_public_insert_policy
  on public.waitlist_registrations
  for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 1 and 80
    and char_length(email) between 3 and 254
    and email = lower(trim(email))
    and registration_status = 'registered'
    and welcome_email_sent_at is null
    and welcome_email_claimed_at is null
  );

-- Private schema for distributed rate limiting
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table if not exists private.rate_limits (
  key_hash text primary key,
  window_start timestamptz not null default now(),
  hit_count integer not null default 1
);

revoke all on table private.rate_limits from public, anon, authenticated;
grant all privileges on table private.rate_limits to service_role;

-- Service-role-only rate limit checker
create or replace function public.check_waitlist_rate_limit(
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_count integer;
begin
  delete from private.rate_limits
  where window_start < now() - interval '1 day';

  insert into private.rate_limits (key_hash, window_start, hit_count)
  values (p_key_hash, now(), 1)
  on conflict (key_hash) do update
    set
      hit_count = case
        when private.rate_limits.window_start + make_interval(secs => p_window_seconds) <= now()
          then 1
        else private.rate_limits.hit_count + 1
      end,
      window_start = case
        when private.rate_limits.window_start + make_interval(secs => p_window_seconds) <= now()
          then now()
        else private.rate_limits.window_start
      end
  returning hit_count into v_count;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.check_waitlist_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_waitlist_rate_limit(text, integer, integer) to service_role;

-- Service-role-only atomic welcome-email send claim
create or replace function public.claim_waitlist_welcome(p_email text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_claimed_id uuid;
begin
  update public.waitlist_registrations
  set welcome_email_claimed_at = now()
  where email = p_email
    and welcome_email_sent_at is null
    and (
      welcome_email_claimed_at is null
      or welcome_email_claimed_at < now() - interval '2 minutes'
    )
  returning id into v_claimed_id;

  return v_claimed_id is not null;
end;
$$;

revoke all on function public.claim_waitlist_welcome(text) from public, anon, authenticated;
grant execute on function public.claim_waitlist_welcome(text) to service_role;
