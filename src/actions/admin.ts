'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminEmail } from '@/lib/constants';
import type { ItemStatus } from '@/lib/types';

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email || !isAdminEmail(user.email)) throw new Error('Akses admin ditolak.');
  return createAdminClient();
}

export async function adminSetReportStatusAction(id: string, status: ItemStatus) {
  if (!['AKTIF', 'SEDANG DICARI', 'DALAM VERIFIKASI', 'SELESAI'].includes(status)) return { ok: false, error: 'Status laporan tidak valid.' };
  try {
    const admin = await requireAdmin();
    const { error } = await admin.from('items').update({ status }).eq('id', id);
    if (error) throw error;
    revalidatePath('/admin');
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    console.error('adminSetReportStatusAction', error);
    return { ok: false, error: 'Status laporan gagal diperbarui.' };
  }
}

export async function adminDeleteReportAction(id: string) {
  try {
    const admin = await requireAdmin();
    const { error } = await admin.from('items').delete().eq('id', id);
    if (error) throw error;
    revalidatePath('/admin');
    revalidatePath('/', 'layout');
    return { ok: true };
  } catch (error) {
    console.error('adminDeleteReportAction', error);
    return { ok: false, error: 'Laporan gagal dihapus.' };
  }
}

export async function adminMarkVoucherUsedAction(id: string) {
  try {
    const admin = await requireAdmin();
    const { error } = await admin.from('vouchers').update({ status: 'TERPAKAI', redeemed_at: new Date().toISOString() }).eq('id', id).eq('status', 'AKTIF');
    if (error) throw error;
    revalidatePath('/admin');
    return { ok: true };
  } catch (error) {
    console.error('adminMarkVoucherUsedAction', error);
    return { ok: false, error: 'Voucher gagal ditandai sebagai terpakai.' };
  }
}
