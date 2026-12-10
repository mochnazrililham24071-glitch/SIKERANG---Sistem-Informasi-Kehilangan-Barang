import { createClient } from '@/lib/supabase/server';
import { getUserId } from '@/lib/data';
import { ProfilView } from '@/components/views/profil-view';
import type { VoucherRow } from '@/lib/types';

export const metadata = { title: 'Profil Pengguna' };

export default async function ProfilPage() {
  const uid = (await getUserId())!;
  const supabase = await createClient();

  const [{ data: mine }, { data: vouchers }] = await Promise.all([
    supabase.from('items').select('type').eq('reporter_id', uid),
    supabase.from('vouchers').select('id, user_id, code, amount, status, expires_at, redeemed_at, created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(50),
  ]);

  const rows = (mine ?? []) as { type: 'kehilangan' | 'temuan' }[];
  return (
    <ProfilView
      stats={{ total: rows.length, hilang: rows.filter((r) => r.type === 'kehilangan').length, temuan: rows.filter((r) => r.type === 'temuan').length }}
      vouchers={(vouchers ?? []) as VoucherRow[]}
    />
  );
}
