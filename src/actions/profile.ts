'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { profileSchema } from '@/lib/validators';
import type { VoucherRow } from '@/lib/types';

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

export async function updateProfileAction(input: unknown): Promise<Result> {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Periksa kembali isian profil.', fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Silakan masuk terlebih dahulu.' };

  const { error } = await supabase
    .from('profiles')
    .update({ full_name: parsed.data.full_name, phone: parsed.data.phone || null })
    .eq('id', user.id);
  if (error) return { ok: false, error: 'Profil gagal diperbarui.' };

  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function updateAvatarAction(url: string | null): Promise<Result> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Silakan masuk terlebih dahulu.' };

  if (url) {
    const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/avatars/${user.id}/`;
    if (!url.startsWith(prefix)) return { ok: false, error: 'Foto profil tidak valid.' };
  }
  const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', user.id);
  if (error) return { ok: false, error: 'Foto profil gagal disimpan.' };

  revalidatePath('/', 'layout');
  return { ok: true };
}

/** Memanggil RPC atomik claim_canteen_voucher (cek ≥200 poin, kurangi 200, buat voucher). */
export async function claimVoucherAction(): Promise<Result<{ voucher: VoucherRow }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Silakan masuk terlebih dahulu.' };

  const { data, error } = await supabase.rpc('claim_canteen_voucher', { p_user_id: user.id }).single();
  if (error || !data) return { ok: false, error: error?.message || 'Voucher gagal diklaim.' };

  revalidatePath('/', 'layout');
  return { ok: true, voucher: data as VoucherRow };
}
