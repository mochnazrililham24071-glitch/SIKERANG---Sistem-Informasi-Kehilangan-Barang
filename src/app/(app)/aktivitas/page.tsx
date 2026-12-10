import { createClient } from '@/lib/supabase/server';
import { getUserId, ITEM_COLUMNS } from '@/lib/data';
import { AktivitasView, type MyClaim } from '@/components/views/aktivitas-view';
import type { PublicItem } from '@/lib/types';

export const metadata = { title: 'Aktivitas Saya' };

export default async function AktivitasPage() {
  const uid = (await getUserId())!; // middleware sudah memastikan login (tanpa query jaringan)
  const supabase = await createClient();

  // 3 query berjalan PARALEL (sebelumnya berurutan: laporan → klaim masuk → klaim saya)
  const [{ data: mine }, { data: pendingRows }, { data: myClaims }] = await Promise.all([
    supabase.from('items').select(ITEM_COLUMNS).eq('reporter_id', uid).order('created_at', { ascending: false }),
    // jumlah klaim MENUNGGU pada laporan milik saya, dalam 1 query (join, tanpa menunggu daftar id)
    supabase.from('claims').select('item_id, items!inner(reporter_id)').eq('status', 'MENUNGGU').eq('items.reporter_id', uid),
    supabase
      .from('claims')
      .select('id, status, created_at, item:items!item_id(id, title, type, category, photo_url)')
      .eq('claimant_id', uid)
      .order('created_at', { ascending: false }),
  ]);

  const pending = ((pendingRows ?? []) as { item_id: string }[]).reduce<Record<string, number>>((acc, r) => ((acc[r.item_id] = (acc[r.item_id] ?? 0) + 1), acc), {});

  return <AktivitasView items={(mine ?? []) as unknown as PublicItem[]} pendingClaims={pending} myClaims={(myClaims ?? []) as unknown as MyClaim[]} />;
}
