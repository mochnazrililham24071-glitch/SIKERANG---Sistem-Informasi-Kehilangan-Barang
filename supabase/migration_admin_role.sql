-- SIKERANG: role admin eksklusif
-- Jalankan setelah schema.sql pada Supabase SQL Editor.

alter table public.profiles add column if not exists role text not null default 'USER';
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('USER', 'ADMIN'));

update public.profiles
set role = 'ADMIN'
where lower(email) = 'moch.nazril.ilham24071@mhs.uingusdur.ac.id';

-- Hanya akun utama yang boleh menjadi ADMIN.
update public.profiles
set role = 'USER'
where role = 'ADMIN'
  and lower(coalesce(email, '')) <> 'moch.nazril.ilham24071@mhs.uingusdur.ac.id';

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(coalesce(new.email, ''));
  v_campus boolean := (v_email like '%@mhs.uingusdur.ac.id' or v_email like '%@uingusdur.ac.id');
begin
  if not v_campus then raise exception 'Hanya email institusi UIN Gus Dur yang diperbolehkan.'; end if;
  insert into public.profiles (id, full_name, email, nim_nip, phone, avatar_url, is_verified_campus, role)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'full_name', ''), nullif(new.raw_user_meta_data ->> 'name', ''), split_part(v_email, '@', 1)), new.email, nullif(new.raw_user_meta_data ->> 'nim_nip', ''), nullif(new.raw_user_meta_data ->> 'phone', ''), nullif(new.raw_user_meta_data ->> 'avatar_url', ''), (v_campus and new.email_confirmed_at is not null), case when v_email = 'moch.nazril.ilham24071@mhs.uingusdur.ac.id' then 'ADMIN' else 'USER' end)
  on conflict (id) do nothing;
  return new;
end;
$$;

-- get_my_profile() returns profiles, so role is available to trusted server reads.
