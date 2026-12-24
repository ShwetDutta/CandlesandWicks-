-- Private administrator allowlist and one-time signup claim helpers
-- Keeps authorized emails and setup code hashes outside public schemas and RLS-exposed tables.

create table if not exists private.admin_allowlist (
  email text primary key,
  setup_code_hash text,
  setup_completed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint admin_allowlist_email_chk check (
    char_length(email) between 3 and 254
    and email = lower(trim(email))
  )
);

alter table private.admin_allowlist enable row level security;
alter table private.admin_allowlist force row level security;

revoke all on table private.admin_allowlist from public, anon, authenticated;
grant all privileges on table private.admin_allowlist to service_role;

insert into private.admin_allowlist (email)
values
  ('shwetdutta29@gmail.com'),
  ('madhavakuzhalone1@gmail.com')
on conflict (email) do nothing;

-- Service-role-only membership check
create or replace function public.is_allowed_admin_email(p_email text)
returns boolean
language sql
security invoker
set search_path = ''
as $$
  select exists(
    select 1
    from private.admin_allowlist
    where email = lower(trim(coalesce(p_email, '')))
  );
$$;

revoke all on function public.is_allowed_admin_email(text) from public, anon, authenticated;
grant execute on function public.is_allowed_admin_email(text) to service_role;

-- Service-role-only atomic one-time signup claim
create or replace function public.claim_admin_signup(
  p_email text,
  p_setup_code_hash text
)
returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_row private.admin_allowlist%rowtype;
begin
  select *
  into v_row
  from private.admin_allowlist
  where email = lower(trim(coalesce(p_email, '')))
  for update;

  if not found then
    return 'not_allowed';
  end if;

  if v_row.setup_completed_at is not null then
    return 'already_registered';
  end if;

  if v_row.setup_code_hash is null or coalesce(p_setup_code_hash, '') <> v_row.setup_code_hash then
    return 'invalid_code';
  end if;

  update private.admin_allowlist
  set setup_completed_at = now(),
      setup_code_hash = null
  where email = v_row.email;

  return 'claimed';
end;
$$;

revoke all on function public.claim_admin_signup(text, text) from public, anon, authenticated;
grant execute on function public.claim_admin_signup(text, text) to service_role;

-- Service-role-only rollback if user creation in Auth fails transiently
create or replace function public.release_admin_signup(
  p_email text,
  p_setup_code_hash text
)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  update private.admin_allowlist
  set setup_completed_at = null,
      setup_code_hash = p_setup_code_hash
  where email = lower(trim(coalesce(p_email, '')))
    and setup_completed_at is not null;
end;
$$;

revoke all on function public.release_admin_signup(text, text) from public, anon, authenticated;
grant execute on function public.release_admin_signup(text, text) to service_role;
