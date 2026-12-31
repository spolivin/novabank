-- The demo account is shared, so a signed-in visitor must not be able to change how it is
-- signed into. Supabase Auth serves those changes directly to the browser, bypassing the
-- backend, so the database has to refuse them.
--
-- An account is protected while its app metadata has "is_demo": true. Users cannot edit
-- app metadata themselves. To change the credentials yourself, remove the flag first.
create function public.protect_demo_credentials()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.encrypted_password is distinct from old.encrypted_password
     or new.email is distinct from old.email
     or new.email_change is distinct from old.email_change
     or new.phone is distinct from old.phone
     or new.phone_change is distinct from old.phone_change then
    raise exception 'demo_account_protected' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger protect_demo_credentials
before update on auth.users
for each row
when (old.raw_app_meta_data ->> 'is_demo' = 'true')
execute function public.protect_demo_credentials();
