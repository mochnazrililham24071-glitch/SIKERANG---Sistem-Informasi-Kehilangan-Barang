'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { claimSchema, uuidSchema } from '@/lib/validators';

type Result = { ok: true; message?: string } | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

export async function submitClaimAction(input: unknown): Promise<Result> {
  const parsed = claimSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Periksa kembali isian klaim.', fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Silakan masuk terlebih dahulu.' };

  const { error } = await supabase.from('claims').insert({
    item_id: parsed.data.item_id,
    claimant_id: user.id,
    secret_answer: parsed.data.secret_answer,
    contact_whatsapp: parsed.data.contact_whatsapp,
  });

  if (error) {
    if (error.code === '23505') return { ok: false, error: 'Anda sudah mengajukan klaim untuk laporan ini.' };
    if (error.code === '42501') return { ok: false, error: 'Klaim tidak dapat diajukan (laporan sudah selesai atau milik Anda sendiri).' };
    console.error('submitClaim error:', error.message);
    return { ok: false, error: 'Klaim gagal dikirim. Silakan coba lagi.' };
  }

  revalidatePath('/', 'layout');
  return { ok: true, message: 'Pengajuan klaim terkirim! Pelapor akan memverifikasi jawaban Anda.' };
}

async function callClaimRpc(fn: 'approve_claim' | 'reject_claim', claimId: string): Promise<Result> {
  if (!uuidSchema.safeParse(claimId).success) return { ok: false, error: 'Klaim tidak valid.' };
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, { p_claim_id: claimId });
  if (error) return { ok: false, error: error.message || 'Gagal memproses klaim.' };
  revalidatePath('/', 'layout');
  return { ok: true };
}

export async function approveClaimAction(claimId: string): Promise<Result> {
  const r = await callClaimRpc('approve_claim', claimId);
  return r.ok ? { ok: true, message: 'Klaim disetujui. Laporan selesai dan +20 poin diberikan kepada penolong.' } : r;
}

export async function rejectClaimAction(claimId: string): Promise<Result> {
  const r = await callClaimRpc('reject_claim', claimId);
  return r.ok ? { ok: true, message: 'Klaim ditolak.' } : r;
}
