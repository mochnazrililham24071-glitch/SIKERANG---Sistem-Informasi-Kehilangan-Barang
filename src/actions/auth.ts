'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getSiteUrl } from '@/lib/site';
import { safeRedirect } from '@/lib/format';
import { forgotSchema, loginSchema, registerSchema, resetSchema } from '@/lib/validators';
import type { ActionState } from '@/lib/types';

async function setRememberCookie(remember: boolean) {
  const store = await cookies();
  store.set('sk_remember', remember ? '1' : '0', {
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    ...(remember ? { maxAge: 60 * 60 * 24 * 365 } : {}),
  });
}

function mapAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email atau password salah.';
  if (m.includes('email not confirmed')) return 'Email belum dikonfirmasi. Periksa kotak masuk Anda untuk tautan konfirmasi.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Email ini sudah terdaftar. Silakan masuk.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.';
  if (m.includes('password')) return 'Password tidak memenuhi syarat keamanan.';
  return 'Terjadi kendala. Silakan coba lagi.';
}

export async function signInAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const remember = formData.get('remember') === 'on';
  await setRememberCookie(remember);
  const supabase = await createClient({ sessionOnly: !remember });

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: mapAuthError(error.message) };

  redirect(safeRedirect(String(formData.get('redirect') ?? '')));
}

export async function signUpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    full_name: formData.get('full_name'),
    nim_nip: formData.get('nim_nip') ?? '',
    email: formData.get('email'),
    phone: formData.get('phone'),
    password: formData.get('password'),
    confirm_password: formData.get('confirm_password'),
  });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const d = parsed.data;
  const redirectTo = safeRedirect(String(formData.get('redirect') ?? ''));
  await setRememberCookie(true);
  const supabase = await createClient({ sessionOnly: false });
  const site = await getSiteUrl();

  const { data, error } = await supabase.auth.signUp({
    email: d.email,
    password: d.password,
    options: {
      emailRedirectTo: `${site}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      data: { full_name: d.full_name, nim_nip: d.nim_nip || null, phone: d.phone },
    },
  });
  if (error) return { error: mapAuthError(error.message) };

  // Supabase tidak melempar error untuk email yang sudah ada (anti-enumerasi) — identities kosong
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return { error: 'Email ini sudah terdaftar. Silakan masuk atau gunakan Lupa Password.' };
  }

  if (!data.session) {
    return { ok: true, message: `Pendaftaran berhasil! Kami mengirim tautan konfirmasi ke ${d.email}. Buka email tersebut lalu masuk.` };
  }
  redirect(redirectTo);
}

export async function googleSignInAction(formData: FormData) {
  const redirectTo = safeRedirect(String(formData.get('redirect') ?? ''));
  await setRememberCookie(true);
  const supabase = await createClient({ sessionOnly: false });
  const site = await getSiteUrl();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${site}/auth/callback?next=${encodeURIComponent(redirectTo)}` },
  });
  if (error || !data.url) redirect(`/login?error=oauth&redirect=${encodeURIComponent(redirectTo)}`);
  redirect(data.url);
}

export async function forgotPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = forgotSchema.safeParse({ email: formData.get('email') });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const site = await getSiteUrl();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${site}/auth/callback?next=${encodeURIComponent('/reset-password')}`,
  });
  // Selalu balas sukses agar tidak membocorkan email mana yang terdaftar
  return { ok: true, message: 'Jika email terdaftar, tautan untuk mengatur ulang password sudah kami kirim. Periksa kotak masuk Anda.' };
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetSchema.safeParse({ password: formData.get('password'), confirm_password: formData.get('confirm_password') });
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Tautan reset sudah kedaluwarsa. Minta tautan baru lewat Lupa Password.' };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: mapAuthError(error.message) };
  redirect('/?reset=ok');
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const store = await cookies();
  store.delete('sk_remember');
  redirect('/');
}
