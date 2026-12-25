create or replace function public.admin_set_role_by_email(
  p_email text,
  p_role text,
  p_grant boolean default true
)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_user_id uuid;
begin
  if not public.is_admin() then
    raise exception 'admin role required';
  end if;

  if p_role not in ('staff', 'admin') then
    raise exception 'only staff or admin roles may be assigned';
  end if;

  select id into v_user_id
  from auth.users
  where lower(email) = lower(btrim(p_email));

  if v_user_id is null then
    raise exception 'user email not found';
  end if;

  if p_grant then
    insert into public.user_roles (user_id, role)
    values (v_user_id, p_role)
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles
    where user_id = v_user_id and role = p_role;
  end if;
end;
$$;

revoke all on function public.admin_set_role_by_email(text, text, boolean) from public, anon;
grant execute on function public.admin_set_role_by_email(text, text, boolean) to authenticated;
