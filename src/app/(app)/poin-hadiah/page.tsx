import { createClient } from '@/lib/supabase/server';
import { getUserId } from '@/lib/data';
import { PoinHadiahView } from '@/components/views/poin-hadiah-view';
import type { VoucherRow } from '@/lib/types';

export const metadata = { title: 'Poin & Hadiah' };

// Halaman informasi: tamu tetap boleh membaca alurnya; saldo & voucher hanya muncul bila sudah login.
export default async function PoinHadiahPage() {
  const uid = await getUserId();
  let vouchers: VoucherRow[] = [];
  if (uid) {
    const supabase = await createClient();
    const { data } = await supabase
      .from('vouchers')
      .select('id, user_id, code, amount, status, expires_at, redeemed_at, created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    vouchers = (data ?? []) as VoucherRow[];
  }
  return <PoinHadiahView vouchers={vouchers} />;
}
