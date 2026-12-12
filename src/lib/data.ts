import 'server-only';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { headers } from 'next/headers';
import { CHECKED_HEADER, UID_HEADER } from '@/lib/auth-headers';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import type { AppUser, PublicItem } from '@/lib/types';
import { isAdminEmail } from '@/lib/constants';

/**
 * Kolom items yang BOLEH dibaca publik. `secret_hint` sengaja tidak ada di sini,
 * dan di database SELECT atas kolom itu juga dicabut (lihat supabase/schema.sql).
 */
export const ITEM_COLUMNS =
  'id, reporter_id, title, type, status, category, campus, building_zone, room_detail, incident_time, public_description, public_characteristic, photo_url, pin_x, pin_y, created_at';

export const ITEM_WITH_REPORTER =
  ITEM_COLUMNS + ', reporter:profiles!reporter_id(full_name, is_verified, is_verified_campus, avatar_url)';

/**
 * ID pengguna terverifikasi. Dibaca dari header internal yang diisi middleware (tanpa panggilan jaringan).
 * Bila header tidak ada (middleware dilewati) barulah jatuh ke supabase.auth.getUser().
 */
export const getUserId = cache(async (): Promise<string | null> => {
  const h = await headers();
  if (h.get(CHECKED_HEADER)) return h.get(UID_HEADER) || null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
});

/** Pengguna login + profil lengkap (poin dsb.) — 1 query RPC; null bila belum login. */
export const getCurrentUser = cache(async (): Promise<AppUser | null> => {
  const uid = await getUserId();
  if (!uid) return null;

  const supabase = await createClient();
  const { data: profile } = await supabase.rpc('get_my_profile').maybeSingle();
  const p = profile as Record<string, any> | null;

  return {
    id: uid,
    name: p?.full_name || 'Pengguna',
    email: p?.email || '',
    phone: p?.phone || '',
    nimNip: p?.nim_nip || '',
    avatarUrl: p?.avatar_url || '',
    points: p?.points ?? 0,
    verifiedReturns: p?.verified_returns ?? 0,
    isVerifiedCampus: !!p?.is_verified_campus,
    isAdmin: isAdminEmail(p?.email || ''),
  };
});

/** Daftar laporan untuk Beranda/Katalog/Peta: tanpa join profil pelapor (tidak ditampilkan di kartu) → query lebih ringan. */
const getCachedPublicItems = unstable_cache(
  async (limit: number) => {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from('items').select(ITEM_COLUMNS).order('created_at', { ascending: false }).limit(limit);
    if (error) throw error;
    return (data ?? []) as unknown as PublicItem[];
  },
  ['public-items'],
  { revalidate: 30 }
);

const getCachedPublicItem = unstable_cache(
  async (id: string) => {
    const supabase = createAdminClient();
    const { data, error } = await supabase.from('items').select(ITEM_WITH_REPORTER).eq('id', id).maybeSingle();
    if (error) throw error;
    return (data as unknown as PublicItem) ?? null;
  },
  ['public-item'],
  { revalidate: 30 }
);

/** Daftar publik di-cache 30 detik; service-role hanya membaca kolom publik yang sudah dibatasi. */
export const getItems = cache(async (limit = 300): Promise<PublicItem[]> => {
  try {
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) return await getCachedPublicItems(limit);
  } catch (error) {
    console.error('getItems cached error:', error);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from('items').select(ITEM_COLUMNS).order('created_at', { ascending: false }).limit(limit);
  if (error) {
    console.error('getItems error:', error.message);
    return [];
  }
  return (data ?? []) as unknown as PublicItem[];
});

/** Satu laporan + info pelapor; cache() mencegah query ganda dalam satu render, cache publik mengurangi round-trip antar navigasi. */
export const getItem = cache(async (id: string): Promise<PublicItem | null> => {
  try {
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) return await getCachedPublicItem(id);
  } catch (error) {
    console.error('getItem cached error:', error);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from('items').select(ITEM_WITH_REPORTER).eq('id', id).maybeSingle();
  if (error) {
    console.error('getItem error:', error.message);
    return null;
  }
  return (data as unknown as PublicItem) ?? null;
});
