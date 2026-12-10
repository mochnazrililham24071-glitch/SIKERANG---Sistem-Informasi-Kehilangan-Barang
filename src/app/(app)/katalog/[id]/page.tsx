import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser, getItem } from '@/lib/data';
import { DetailView } from '@/components/views/detail-view';
import { uuidSchema } from '@/lib/validators';
import type { ClaimRow } from '@/lib/types';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) return { title: 'Detail Barang' };
  const item = await getItem(id); // di-cache per request → tidak query ganda dengan halaman
  return { title: item ? item.title : 'Detail Barang' };
}

export default async function DetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  // Laporan & pengguna diambil bersamaan (pengguna tanpa jaringan: dari header middleware + 1 RPC yang juga dipakai layout)
  const [item, user] = await Promise.all([getItem(id), getCurrentUser()]);
  if (!item) notFound();

  const supabase = await createClient();
  const isReporter = !!user && user.id === item.reporter_id;

  let secretHint: string | null = null; // HANYA terisi bila pembuka halaman adalah pelapor (via RPC terlindungi)
  let claims: ClaimRow[] = [];
  let conversations: { id: string; inquirerName: string }[] = [];
  let myClaim: { id: string; status: string; created_at: string } | null = null;

  if (user && isReporter) {
    const [{ data: secret }, { data: claimRows }, { data: convs }] = await Promise.all([
      supabase.rpc('get_item_secret', { p_item_id: item.id }),
      supabase
        .from('claims')
        .select('id, item_id, claimant_id, secret_answer, contact_whatsapp, status, created_at, claimant:profiles!claimant_id(full_name, is_verified, is_verified_campus)')
        .eq('item_id', item.id)
        .order('created_at', { ascending: false }),
      supabase.from('conversations').select('id, inquirer:profiles!inquirer_id(full_name)').eq('item_id', item.id).order('last_message_at', { ascending: false }),
    ]);
    secretHint = (secret as string | null) ?? null;
    claims = (claimRows ?? []) as unknown as ClaimRow[];
    conversations = ((convs ?? []) as unknown as { id: string; inquirer: { full_name: string } | null }[]).map((c) => ({
      id: c.id,
      inquirerName: c.inquirer?.full_name ?? 'Pengguna',
    }));
  } else if (user) {
    const { data } = await supabase.from('claims').select('id, status, created_at').eq('item_id', item.id).eq('claimant_id', user.id).maybeSingle();
    myClaim = (data as typeof myClaim) ?? null;
  }

  return <DetailView item={item} isReporter={isReporter} secretHint={secretHint} claims={claims} conversations={conversations} myClaim={myClaim} />;
}
