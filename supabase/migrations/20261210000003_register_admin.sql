-- MAS TECH — register the admin
-- Run AFTER creating the admin user in Authentication > Users.
-- Sign ups are disabled, so there must be exactly ONE user; it becomes the admin.

do $$
declare
  user_count int;
begin
  select count(*) into user_count from auth.users;
  if user_count <> 1 then
    raise exception 'Expected exactly 1 user in auth.users, found %. Fix the users list first.', user_count;
  end if;

  insert into public.admins (user_id)
  select id from auth.users
  on conflict (user_id) do nothing;
end;
$$;

-- Check: should return 1 row
select a.user_id, u.email from public.admins a join auth.users u on u.id = a.user_id;
