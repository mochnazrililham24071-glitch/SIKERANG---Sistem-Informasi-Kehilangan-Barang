-- =============================================================================
-- SIKERANG — Sistem Informasi Kehilangan Barang (UIN K.H. Abdurrahman Wahid Pekalongan)
-- Skema PostgreSQL untuk Supabase. Jalankan SELURUH file ini di:
--   Supabase Dashboard → SQL Editor → New query → Run
-- Aman dijalankan ulang (idempotent) pada project yang masih kosong / pengembangan.
-- =============================================================================

create extension if not exists pgcrypto with schema extensions;

-- =============================================================================
-- 1. PROFILES (terhubung ke auth.users)
-- =============================================================================
create table if not exists public.profiles (
  id                  uuid primary key references auth.users(id) on delete cascade,
  full_name           text        not null default '',
  email               text,
  nim_nip             text,
  phone               text,
  avatar_url          text,
  is_verified         boolean     not null default true,
  is_verified_campus  boolean     not null default false,   -- true bila email kampus & sudah dikonfirmasi
  points              integer     not null default 0 check (points >= 0),
  verified_returns    integer     not null default 0 check (verified_returns >= 0),
  role                text        not null default 'USER' check (role in ('USER', 'ADMIN')),
  created_at          timestamptz not null default now()
);

-- Trigger: buat profil otomatis saat pengguna mendaftar (email/password maupun Google OAuth)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(coalesce(new.email, ''));
  v_campus boolean := (v_email like '%@mhs.uingusdur.ac.id' or v_email like '%@uingusdur.ac.id');
begin
  if not v_campus then raise exception 'Hanya email institusi UIN Gus Dur yang diperbolehkan.'; end if;
  insert into public.profiles (id, full_name, email, nim_nip, phone, avatar_url, is_verified_campus, role)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', ''),
      split_part(v_email, '@', 1)
    ),
    new.email,
    nullif(new.raw_user_meta_data ->> 'nim_nip', ''),
    nullif(new.raw_user_meta_data ->> 'phone', ''),
    nullif(new.raw_user_meta_data ->> 'avatar_url', ''),
    -- lencana kampus hanya bila email sudah terkonfirmasi (mencegah klaim domain palsu)
    (v_campus and new.email_confirmed_at is not null),
    case when v_email = 'moch.nazril.ilham24071@mhs.uingusdur.ac.id' then 'ADMIN' else 'USER' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger: setelah email dikonfirmasi, berikan centang terverifikasi kampus bila domainnya sesuai
create or replace function public.handle_user_confirmed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(coalesce(new.email, ''));
begin
  if new.email_confirmed_at is not null and old.email_confirmed_at is null then
    update public.profiles
       set is_verified_campus = (v_email like '%@mhs.uingusdur.ac.id' or v_email like '%@uingusdur.ac.id')
     where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_confirmed on auth.users;
create trigger on_auth_user_confirmed
  after update of email_confirmed_at on auth.users
  for each row execute function public.handle_user_confirmed();

-- =============================================================================
-- 2. ITEMS (laporan kehilangan & penemuan)
-- =============================================================================
create table if not exists public.items (
  id                    uuid primary key default gen_random_uuid(),
  reporter_id           uuid        not null references public.profiles(id) on delete cascade,
  title                 text        not null check (char_length(title) between 3 and 120),
  type                  text        not null check (type in ('kehilangan', 'temuan')),
  status                text        not null default 'AKTIF'
                                    check (status in ('SEDANG DICARI', 'AKTIF', 'DALAM VERIFIKASI', 'SELESAI')),
  category              text        not null check (category in (
                          'Elektronik','Aksesoris','Pakaian','Tas','Dompet',
                          'Kartu Identitas','Buku & Alat Tulis','Kunci','Dokumen','Lainnya')),
  campus                text        not null check (campus in ('Kampus 1', 'Kampus 2')),
  building_zone         text        not null,
  room_detail           text,
  incident_time         timestamptz not null,
  public_description    text        not null check (char_length(public_description) between 10 and 1000),
  public_characteristic text,
  secret_hint           text        not null default '',   -- WAJIB DILINDUNGI (lihat GRANT kolom di bawah)
  photo_url             text,
  pin_x                 integer     not null default 280,
  pin_y                 integer     not null default 165,
  created_at            timestamptz not null default now()
);

create index if not exists items_created_at_idx  on public.items (created_at desc);
create index if not exists items_reporter_idx    on public.items (reporter_id);
create index if not exists items_type_status_idx on public.items (type, status);
create index if not exists items_campus_idx      on public.items (campus);

-- Status awal ditentukan server (klien tidak boleh membuat laporan langsung SELESAI)
create or replace function public.items_set_defaults()
returns trigger
language plpgsql
as $$
begin
  new.status := case when new.type = 'kehilangan' then 'SEDANG DICARI' else 'AKTIF' end;
  if coalesce(new.secret_hint, '') = '' then
    new.secret_hint := 'Diverifikasi langsung oleh pelapor';
  end if;
  return new;
end;
$$;

drop trigger if exists items_before_insert on public.items;
create trigger items_before_insert
  before insert on public.items
  for each row execute function public.items_set_defaults();

-- =============================================================================
-- 3. CLAIMS (pengajuan klaim kepemilikan)
-- =============================================================================
create table if not exists public.claims (
  id               uuid primary key default gen_random_uuid(),
  item_id          uuid        not null references public.items(id) on delete cascade,
  claimant_id      uuid        not null references public.profiles(id) on delete cascade,
  secret_answer    text        not null check (char_length(secret_answer) between 3 and 300),
  contact_whatsapp text        not null,
  status           text        not null default 'MENUNGGU' check (status in ('MENUNGGU', 'DISETUJUI', 'DITOLAK')),
  created_at       timestamptz not null default now(),
  unique (item_id, claimant_id)
);
create index if not exists claims_item_idx     on public.claims (item_id);
create index if not exists claims_claimant_idx on public.claims (claimant_id);

-- =============================================================================
-- 4. CONVERSATIONS & MESSAGES (chat real-time pelapor ↔ penanya)
-- =============================================================================
create table if not exists public.conversations (
  id              uuid primary key default gen_random_uuid(),
  item_id         uuid        not null references public.items(id) on delete cascade,
  reporter_id     uuid        not null references public.profiles(id) on delete cascade,
  inquirer_id     uuid        not null references public.profiles(id) on delete cascade,
  last_message_at timestamptz not null default now(),
  created_at      timestamptz not null default now(),
  unique (item_id, inquirer_id),
  check (reporter_id <> inquirer_id)
);
create index if not exists conversations_reporter_idx on public.conversations (reporter_id);
create index if not exists conversations_inquirer_idx on public.conversations (inquirer_id);

create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid        not null references public.conversations(id) on delete cascade,
  sender_id       uuid        not null references public.profiles(id) on delete cascade,
  body            text        not null check (char_length(body) between 1 and 2000),
  is_read         boolean     not null default false,
  created_at      timestamptz not null default now()
);
create index if not exists messages_conv_idx on public.messages (conversation_id, created_at);

-- =============================================================================
-- 5. NOTIFICATIONS (notifikasi klaim & chat)
-- =============================================================================
create table if not exists public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid        not null references public.profiles(id) on delete cascade,
  type       text        not null,
  title      text        not null,
  body       text,
  link       text,
  is_read    boolean     not null default false,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

-- =============================================================================
-- 6. VOUCHERS (Voucher Makan Kantin Rp 10.000)
-- =============================================================================
create table if not exists public.vouchers (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid        not null references public.profiles(id) on delete cascade,
  code        text        not null unique,            -- SKR-KANTIN-10K-XXXXXX
  amount      integer     not null default 10000,
  status      text        not null default 'AKTIF' check (status in ('AKTIF', 'TERPAKAI')),
  expires_at  timestamptz not null,
  redeemed_at timestamptz,
  created_at  timestamptz not null default now()
);
create index if not exists vouchers_user_idx on public.vouchers (user_id, created_at desc);

-- Indeks pendukung query halaman (Aktivitas, Detail, Chat) agar tetap cepat saat data membesar
create index if not exists claims_item_status_idx   on public.claims (item_id, status);
create index if not exists items_reporter_created_idx on public.items (reporter_id, created_at desc);
create index if not exists messages_conv_unread_idx on public.messages (conversation_id) where is_read = false;
create index if not exists conversations_item_idx   on public.conversations (item_id);

-- =============================================================================
-- 7. HAK AKSES TINGKAT KOLOM  (inti perlindungan secret_hint & poin)
--    RLS bekerja per-baris; kolom rahasia dilindungi dengan mencabut SELECT kolom tsb.
--    Akibatnya `select *` dari klien akan ditolak — selalu pilih kolom publik secara eksplisit.
-- =============================================================================
revoke all on public.profiles      from anon, authenticated;
revoke all on public.items         from anon, authenticated;
revoke all on public.claims        from anon, authenticated;
revoke all on public.conversations from anon, authenticated;
revoke all on public.messages      from anon, authenticated;
revoke all on public.notifications from anon, authenticated;
revoke all on public.vouchers      from anon, authenticated;

-- profiles: kolom publik saja (email, HP, NIM, poin dibaca lewat RPC get_my_profile)
grant select (id, full_name, avatar_url, is_verified, is_verified_campus, created_at) on public.profiles to anon, authenticated;
grant update (full_name, nim_nip, phone, avatar_url) on public.profiles to authenticated;   -- points TIDAK bisa diubah klien

-- items: secret_hint TIDAK ikut di GRANT SELECT
grant select (id, reporter_id, title, type, status, category, campus, building_zone, room_detail,
              incident_time, public_description, public_characteristic, photo_url, pin_x, pin_y, created_at)
  on public.items to anon, authenticated;
grant insert (reporter_id, title, type, category, campus, building_zone, room_detail, incident_time,
              public_description, public_characteristic, secret_hint, photo_url, pin_x, pin_y)
  on public.items to authenticated;
grant update (title, public_description, public_characteristic, secret_hint, room_detail, photo_url)
  on public.items to authenticated;                                                         -- status hanya lewat RPC
grant delete on public.items to authenticated;

-- claims: status hanya berubah lewat RPC approve_claim / reject_claim
grant select on public.claims to authenticated;
grant insert (item_id, claimant_id, secret_answer, contact_whatsapp) on public.claims to authenticated;

grant select on public.conversations to authenticated;
grant select, insert on public.messages to authenticated;
grant update (is_read) on public.messages to authenticated;

grant select on public.notifications to authenticated;
grant update (is_read) on public.notifications to authenticated;

grant select on public.vouchers to authenticated;

-- =============================================================================
-- 8. ROW LEVEL SECURITY
-- =============================================================================
alter table public.profiles      enable row level security;
alter table public.items         enable row level security;
alter table public.claims        enable row level security;
alter table public.conversations enable row level security;
alter table public.messages      enable row level security;
alter table public.notifications enable row level security;
alter table public.vouchers      enable row level security;

-- profiles
drop policy if exists profiles_select_public on public.profiles;
create policy profiles_select_public on public.profiles for select to anon, authenticated using (true);
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- items
drop policy if exists items_select_all on public.items;
create policy items_select_all on public.items for select to anon, authenticated using (true);
drop policy if exists items_insert_own on public.items;
create policy items_insert_own on public.items for insert to authenticated with check (reporter_id = auth.uid());
drop policy if exists items_update_own on public.items;
create policy items_update_own on public.items for update to authenticated
  using (reporter_id = auth.uid() and status <> 'SELESAI') with check (reporter_id = auth.uid());
drop policy if exists items_delete_own on public.items;
create policy items_delete_own on public.items for delete to authenticated
  using (reporter_id = auth.uid() and status <> 'SELESAI');

-- claims: pengklaim melihat klaimnya sendiri; pelapor melihat semua klaim atas laporannya
drop policy if exists claims_select on public.claims;
create policy claims_select on public.claims for select to authenticated
  using (
    claimant_id = auth.uid()
    or exists (select 1 from public.items i where i.id = claims.item_id and i.reporter_id = auth.uid())
  );
drop policy if exists claims_insert on public.claims;
create policy claims_insert on public.claims for insert to authenticated
  with check (
    claimant_id = auth.uid()
    and exists (
      select 1 from public.items i
       where i.id = item_id and i.reporter_id <> auth.uid() and i.status <> 'SELESAI'
    )
  );

-- conversations (dibuat lewat RPC start_conversation)
drop policy if exists conversations_select on public.conversations;
create policy conversations_select on public.conversations for select to authenticated
  using (auth.uid() in (reporter_id, inquirer_id));

-- messages
drop policy if exists messages_select on public.messages;
create policy messages_select on public.messages for select to authenticated
  using (exists (select 1 from public.conversations c
                  where c.id = messages.conversation_id and auth.uid() in (c.reporter_id, c.inquirer_id)));
drop policy if exists messages_insert on public.messages;
create policy messages_insert on public.messages for insert to authenticated
  with check (
    sender_id = auth.uid()
    and exists (select 1 from public.conversations c
                 where c.id = conversation_id and auth.uid() in (c.reporter_id, c.inquirer_id))
  );
drop policy if exists messages_mark_read on public.messages;
create policy messages_mark_read on public.messages for update to authenticated
  using (sender_id <> auth.uid()
         and exists (select 1 from public.conversations c
                      where c.id = messages.conversation_id and auth.uid() in (c.reporter_id, c.inquirer_id)))
  with check (sender_id <> auth.uid());

-- notifications
drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications for select to authenticated using (user_id = auth.uid());
drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- vouchers
drop policy if exists vouchers_select_own on public.vouchers;
create policy vouchers_select_own on public.vouchers for select to authenticated using (user_id = auth.uid());

-- =============================================================================
-- 9. TRIGGER: notifikasi & status otomatis
-- =============================================================================
create or replace function public.on_claim_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item public.items%rowtype;
begin
  select * into v_item from public.items where id = new.item_id;

  if v_item.status <> 'SELESAI' then
    update public.items set status = 'DALAM VERIFIKASI' where id = v_item.id;
  end if;

  insert into public.notifications (user_id, type, title, body, link)
  values (v_item.reporter_id, 'claim', 'Klaim baru masuk',
          'Ada pengajuan klaim untuk "' || v_item.title || '". Periksa jawaban pengklaim.',
          '/katalog/' || v_item.id);
  return new;
end;
$$;

drop trigger if exists claims_after_insert on public.claims;
create trigger claims_after_insert
  after insert on public.claims
  for each row execute function public.on_claim_created();

create or replace function public.on_message_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_conv public.conversations%rowtype;
  v_target uuid;
  v_sender text;
begin
  select * into v_conv from public.conversations where id = new.conversation_id;
  update public.conversations set last_message_at = new.created_at where id = v_conv.id;

  v_target := case when new.sender_id = v_conv.reporter_id then v_conv.inquirer_id else v_conv.reporter_id end;
  select full_name into v_sender from public.profiles where id = new.sender_id;

  insert into public.notifications (user_id, type, title, body, link)
  values (v_target, 'message', 'Pesan baru dari ' || coalesce(v_sender, 'pengguna'),
          left(new.body, 120), '/chat/' || v_conv.id);
  return new;
end;
$$;

drop trigger if exists messages_after_insert on public.messages;
create trigger messages_after_insert
  after insert on public.messages
  for each row execute function public.on_message_created();

-- =============================================================================
-- 10. RPC (SECURITY DEFINER) — logika atomik & akses data terlindungi
-- =============================================================================

-- Profil lengkap milik sendiri (email, HP, poin, dst.)
create or replace function public.get_my_profile()
returns public.profiles
language sql
security definer
stable
set search_path = public
as $$
  select * from public.profiles where id = auth.uid();
$$;

-- Ciri rahasia: hanya untuk pelapor laporan tsb. (selain itu mengembalikan NULL)
create or replace function public.get_item_secret(p_item_id uuid)
returns text
language sql
security definer
stable
set search_path = public
as $$
  select secret_hint from public.items where id = p_item_id and reporter_id = auth.uid();
$$;

-- Mulai / ambil percakapan antara pelapor dan penanya
create or replace function public.start_conversation(p_item_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reporter uuid;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'Silakan masuk terlebih dahulu'; end if;
  select reporter_id into v_reporter from public.items where id = p_item_id;
  if v_reporter is null then raise exception 'Laporan tidak ditemukan'; end if;
  if v_reporter = auth.uid() then raise exception 'Anda adalah pelapor laporan ini'; end if;

  insert into public.conversations (item_id, reporter_id, inquirer_id)
  values (p_item_id, v_reporter, auth.uid())
  on conflict (item_id, inquirer_id) do nothing;

  select id into v_id from public.conversations where item_id = p_item_id and inquirer_id = auth.uid();
  return v_id;
end;
$$;

-- Pelapor menyetujui klaim → barang SELESAI, +20 poin ke penemu/penolong (atomik)
create or replace function public.approve_claim(p_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_claim  public.claims%rowtype;
  v_item   public.items%rowtype;
  v_helper uuid;
begin
  if auth.uid() is null then raise exception 'Silakan masuk terlebih dahulu'; end if;

  select * into v_claim from public.claims where id = p_claim_id for update;
  if not found then raise exception 'Klaim tidak ditemukan'; end if;

  select * into v_item from public.items where id = v_claim.item_id for update;
  if v_item.reporter_id <> auth.uid() then raise exception 'Hanya pelapor yang dapat menyetujui klaim'; end if;
  if v_item.status = 'SELESAI' then raise exception 'Laporan ini sudah selesai'; end if;
  if v_claim.status <> 'MENUNGGU' then raise exception 'Klaim ini sudah diproses'; end if;

  update public.claims set status = 'DISETUJUI' where id = v_claim.id;
  update public.claims set status = 'DITOLAK'
   where item_id = v_item.id and id <> v_claim.id and status = 'MENUNGGU';
  update public.items set status = 'SELESAI' where id = v_item.id;

  -- Laporan "temuan": pelapor = penemu → dia dapat poin.
  -- Laporan "kehilangan": pengaju klaim = orang yang menemukan & menyerahkan → dia dapat poin.
  v_helper := case when v_item.type = 'temuan' then v_item.reporter_id else v_claim.claimant_id end;
  update public.profiles
     set points = points + 20, verified_returns = verified_returns + 1
   where id = v_helper;

  insert into public.notifications (user_id, type, title, body, link)
  values (v_claim.claimant_id, 'claim_approved', 'Klaim disetujui',
          'Klaim Anda untuk "' || v_item.title || '" disetujui. Hubungi pelapor untuk serah-terima.',
          '/katalog/' || v_item.id);
  insert into public.notifications (user_id, type, title, body, link)
  values (v_helper, 'points', '+20 poin diterima', 'Terima kasih sudah membantu mengembalikan barang.', '/profil');
end;
$$;

-- Pelapor menolak klaim. Bila tak ada klaim menunggu lagi, status laporan dikembalikan.
create or replace function public.reject_claim(p_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_claim public.claims%rowtype;
  v_item  public.items%rowtype;
  v_pending integer;
begin
  if auth.uid() is null then raise exception 'Silakan masuk terlebih dahulu'; end if;

  select * into v_claim from public.claims where id = p_claim_id for update;
  if not found then raise exception 'Klaim tidak ditemukan'; end if;
  select * into v_item from public.items where id = v_claim.item_id for update;
  if v_item.reporter_id <> auth.uid() then raise exception 'Hanya pelapor yang dapat menolak klaim'; end if;
  if v_claim.status <> 'MENUNGGU' then raise exception 'Klaim ini sudah diproses'; end if;

  update public.claims set status = 'DITOLAK' where id = v_claim.id;

  select count(*) into v_pending from public.claims where item_id = v_item.id and status = 'MENUNGGU';
  if v_pending = 0 and v_item.status = 'DALAM VERIFIKASI' then
    update public.items
       set status = case when type = 'kehilangan' then 'SEDANG DICARI' else 'AKTIF' end
     where id = v_item.id;
  end if;

  insert into public.notifications (user_id, type, title, body, link)
  values (v_claim.claimant_id, 'claim_rejected', 'Klaim belum dapat diverifikasi',
          'Jawaban Anda untuk "' || v_item.title || '" belum cocok dengan ciri rahasia.', '/katalog/' || v_item.id);
end;
$$;

-- Sufiks kode voucher: 6 karakter acak kriptografis, tanpa huruf/angka yang mudah tertukar (I, L, O, 0, 1)
create or replace function public.gen_voucher_suffix()
returns text
language plpgsql
volatile
set search_path = public, extensions
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   -- 31 karakter
  b bytea := extensions.gen_random_bytes(6);
  result text := '';
  i integer;
begin
  for i in 0..5 loop
    result := result || substr(alphabet, (get_byte(b, i) % 31) + 1, 1);
  end loop;
  return result;
end;
$$;

-- Tukar 200 poin → 1 voucher kantin, dalam SATU transaksi (cek poin, kurangi, buat voucher)
create or replace function public.claim_canteen_voucher(p_user_id uuid)
returns public.vouchers
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_points integer;
  v_row    public.vouchers;
  v_try    integer := 0;
begin
  if auth.uid() is null or auth.uid() <> p_user_id then
    raise exception 'Tidak diizinkan';
  end if;

  select points into v_points from public.profiles where id = p_user_id for update;
  if v_points is null then raise exception 'Profil tidak ditemukan'; end if;
  if v_points < 200 then raise exception 'Poin belum mencukupi (butuh 200 poin)'; end if;

  update public.profiles set points = points - 200 where id = p_user_id;

  loop
    begin
      insert into public.vouchers (user_id, code, amount, status, expires_at)
      values (p_user_id, 'SKR-KANTIN-10K-' || public.gen_voucher_suffix(), 10000, 'AKTIF', now() + interval '30 days')
      returning * into v_row;
      exit;
    exception when unique_violation then
      v_try := v_try + 1;
      if v_try > 5 then raise exception 'Gagal membuat kode voucher, coba lagi'; end if;
    end;
  end loop;

  return v_row;
end;
$$;

-- Verifikasi publik untuk kasir kantin (tanpa membocorkan data pemilik selain nama depan)
create or replace function public.verify_voucher(p_code text)
returns table (code text, amount integer, status text, expires_at timestamptz,
               redeemed_at timestamptz, is_expired boolean, owner_first_name text)
language sql
security definer
stable
set search_path = public
as $$
  select v.code, v.amount, v.status, v.expires_at, v.redeemed_at,
         (v.status = 'AKTIF' and v.expires_at < now()) as is_expired,
         split_part(coalesce(p.full_name, ''), ' ', 1) as owner_first_name
    from public.vouchers v
    left join public.profiles p on p.id = v.user_id
   where v.code = upper(trim(p_code))
   limit 1;
$$;

-- Tandai terpakai (1x). HANYA service_role (dipanggil Server Action setelah cek PIN kasir)
create or replace function public.redeem_voucher(p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  update public.vouchers
     set status = 'TERPAKAI', redeemed_at = now()
   where code = upper(trim(p_code)) and status = 'AKTIF' and expires_at > now();
  get diagnostics v_count = row_count;
  return v_count = 1;
end;
$$;

-- Izin eksekusi RPC
revoke execute on function public.get_my_profile()            from public, anon;
revoke execute on function public.get_item_secret(uuid)       from public, anon;
revoke execute on function public.start_conversation(uuid)    from public, anon;
revoke execute on function public.approve_claim(uuid)         from public, anon;
revoke execute on function public.reject_claim(uuid)          from public, anon;
revoke execute on function public.claim_canteen_voucher(uuid) from public, anon;
revoke execute on function public.redeem_voucher(text)        from public, anon, authenticated;
revoke execute on function public.gen_voucher_suffix()        from public, anon, authenticated;

grant execute on function public.get_my_profile()            to authenticated;
grant execute on function public.get_item_secret(uuid)       to authenticated;
grant execute on function public.start_conversation(uuid)    to authenticated;
grant execute on function public.approve_claim(uuid)         to authenticated;
grant execute on function public.reject_claim(uuid)          to authenticated;
grant execute on function public.claim_canteen_voucher(uuid) to authenticated;
grant execute on function public.verify_voucher(text)        to anon, authenticated;
grant execute on function public.redeem_voucher(text)        to service_role;

-- =============================================================================
-- 11. STORAGE BUCKETS  (barang-photos, avatars) — baca publik, tulis hanya ke folder sendiri
-- =============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('barang-photos', 'barang-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('avatars',       'avatars',       true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- File di bucket publik dapat diakses lewat URL publik tanpa policy SELECT.
-- Policy di bawah memberi pemilik hak kelola (termasuk upsert) hanya pada folder {user_id}/.
drop policy if exists "sikerang_storage_select_own" on storage.objects;
create policy "sikerang_storage_select_own" on storage.objects for select to authenticated
  using (bucket_id in ('barang-photos', 'avatars') and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "sikerang_storage_insert_own" on storage.objects;
create policy "sikerang_storage_insert_own" on storage.objects for insert to authenticated
  with check (bucket_id in ('barang-photos', 'avatars') and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "sikerang_storage_update_own" on storage.objects;
create policy "sikerang_storage_update_own" on storage.objects for update to authenticated
  using (bucket_id in ('barang-photos', 'avatars') and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "sikerang_storage_delete_own" on storage.objects;
create policy "sikerang_storage_delete_own" on storage.objects for delete to authenticated
  using (bucket_id in ('barang-photos', 'avatars') and (storage.foldername(name))[1] = auth.uid()::text);

-- =============================================================================
-- 12. REALTIME (chat & notifikasi)
-- =============================================================================
do $$
begin
  begin alter publication supabase_realtime add table public.messages;      exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.notifications; exception when duplicate_object then null; end;
end $$;

-- =============================================================================
-- Selesai. Langkah berikutnya: Authentication → Providers → aktifkan Email (Confirm email: ON) & Google.
-- =============================================================================
