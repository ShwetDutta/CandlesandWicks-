-- Private Realtime Broadcast authorization for allowlisted admins
-- Never alters realtime.messages ownership/RLS setting (already enabled by Supabase).

grant usage on schema private to authenticated;

create or replace function private.is_authenticated_admin()
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from auth.users u
    join private.admin_allowlist a
      on lower(trim(u.email)) = a.email
    where u.id = (select auth.uid())
      and (u.email_confirmed_at is not null or u.confirmed_at is not null)
  );
$$;

revoke all on function private.is_authenticated_admin() from public, anon;
grant execute on function private.is_authenticated_admin() to authenticated;

drop policy if exists "allowlisted admins can receive waitlist broadcasts" on "realtime"."messages";

create policy "allowlisted admins can receive waitlist broadcasts"
  on "realtime"."messages"
  for select
  to authenticated
  using (
    (select realtime.topic()) = 'waitlist-admin-events'
    and realtime.messages.extension in ('broadcast')
    and private.is_authenticated_admin()
  );
