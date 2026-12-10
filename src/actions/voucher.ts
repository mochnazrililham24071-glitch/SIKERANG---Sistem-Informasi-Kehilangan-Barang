'use server';

import { timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import type { ActionState } from '@/lib/types';

function pinMatches(input: string, expected: string): boolean {
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Kasir menandai voucher terpakai (1x). Dijalankan dengan service-role setelah PIN kasir dicek. */
export async function redeemVoucherAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const code = String(formData.get('code') ?? '').trim().toUpperCase();
  if (!/^SKR-KANTIN-10K-[A-Z0-9]{3,12}$/.test(code)) return { error: 'Kode voucher tidak valid.' };

  const requiredPin = process.env.CASHIER_PIN;
  if (requiredPin) {
    const pin = String(formData.get('pin') ?? '');
    if (!pinMatches(pin, requiredPin)) return { error: 'PIN kasir salah.' };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.rpc('redeem_voucher', { p_code: code });
  if (error) {
    console.error('redeem_voucher error:', error.message);
    return { error: 'Gagal memproses voucher. Coba lagi.' };
  }
  if (!data) return { error: 'Voucher tidak dapat digunakan (sudah terpakai atau kedaluwarsa).' };

  revalidatePath(`/verify-voucher/${code}`);
  return { ok: true, message: 'Voucher berhasil ditandai sudah digunakan.' };
}
