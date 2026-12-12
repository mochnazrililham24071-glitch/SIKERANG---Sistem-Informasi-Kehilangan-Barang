'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { forgotPasswordAction, googleSignInAction, resetPasswordAction, signInAction, signUpAction } from '@/actions/auth';
import { isCampusEmail } from '@/lib/constants';
import type { ActionState } from '@/lib/types';
import { Alert, Field, GoogleIcon, SubmitButton } from './auth-ui';

const initial: ActionState = {};

function GoogleButton({ redirect }: { redirect: string }) {
  return (
    <form action={googleSignInAction}>
      <input type="hidden" name="redirect" value={redirect} />
      <button type="submit" className="w-full py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-sm inline-flex items-center justify-center gap-2.5 cursor-pointer">
        <GoogleIcon /> Masuk dengan Google
      </button>
    </form>
  );
}

const Divider = () => (
  <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
    <span className="h-px flex-1 bg-slate-200" /> atau dengan email <span className="h-px flex-1 bg-slate-200" />
  </div>
);

export function LoginForm({ redirect, notice }: { redirect: string; notice?: string }) {
  const [state, action, pending] = useActionState(signInAction, initial);
  const registerHref = `/register?redirect=${encodeURIComponent(redirect)}`;
  return (
    <div className="bg-white rounded-2xl border border-cardBorder p-6 sm:p-7 space-y-5 shadow-sm">
      <div className="text-center">
        <h1 className="text-[24px] font-extrabold text-slate-900 tracking-tight">Masuk</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Masuk untuk melapor, mengklaim, dan mengumpulkan poin.</p>
        <p className="text-[11px] font-semibold text-cyanBrand-dark mt-2">Khusus email @mhs.uingusdur.ac.id atau @uingusdur.ac.id</p>
      </div>
      {notice && <Alert kind="error">{notice}</Alert>}
      <GoogleButton redirect={redirect} />
      <Divider />
      <form action={action} className="space-y-4" noValidate>
        <input type="hidden" name="redirect" value={redirect} />
        <Field label="Email" name="email" type="email" autoComplete="email" placeholder="nama@mhs.uingusdur.ac.id" errors={state.fieldErrors?.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Password Anda" errors={state.fieldErrors?.password} />
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" name="remember" defaultChecked className="w-4 h-4 accent-[#0D8A99]" /> Ingat sesi saya
          </label>
          <Link prefetch={true} href="/forgot-password" className="text-xs font-bold text-cyanBrand-dark hover:underline">Lupa password?</Link>
        </div>
        {state.error && <Alert kind="error">{state.error}</Alert>}
        <SubmitButton pending={pending}>{pending ? 'Memproses…' : 'Masuk'}</SubmitButton>
      </form>
      <p className="text-xs text-center text-slate-600">
        Belum punya akun? <Link prefetch={true} href={registerHref} className="font-extrabold text-cyanBrand-dark hover:underline">Daftar sekarang</Link>
      </p>
    </div>
  );
}

export function RegisterForm({ redirect }: { redirect: string }) {
  const [state, action, pending] = useActionState(signUpAction, initial);
  const [email, setEmail] = useState('');
  const loginHref = `/login?redirect=${encodeURIComponent(redirect)}`;

  if (state.ok) {
    return (
      <div className="bg-white rounded-2xl border border-cardBorder p-7 space-y-4 shadow-sm text-center">
        <h1 className="text-[22px] font-extrabold text-slate-900">Cek email Anda</h1>
        <Alert kind="success">{state.message}</Alert>
        <Link prefetch={true} href={loginHref} className="inline-block text-sm font-extrabold text-cyanBrand-dark hover:underline">Ke halaman Masuk</Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-cardBorder p-6 sm:p-7 space-y-5 shadow-sm">
      <div className="text-center">
        <h1 className="text-[24px] font-extrabold text-slate-900 tracking-tight">Daftar</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Buat akun SIKERANG untuk civitas akademika UIN Gus Dur.</p>
        <p className="text-[11px] font-semibold text-cyanBrand-dark mt-2">Pendaftaran hanya untuk email @mhs.uingusdur.ac.id atau @uingusdur.ac.id</p>
      </div>
      <GoogleButton redirect={redirect} />
      <Divider />
      <form action={action} className="space-y-4" noValidate>
        <input type="hidden" name="redirect" value={redirect} />
        <Field label="Nama Lengkap" name="full_name" autoComplete="name" placeholder="Nama sesuai identitas" errors={state.fieldErrors?.full_name} />
        <Field label="NIM / NIP" name="nim_nip" required={false} placeholder="Kosongkan bila tamu kampus" errors={state.fieldErrors?.nim_nip} />
        <div>
          <Field label="Email" name="email" type="email" autoComplete="email" placeholder="nama@mhs.uingusdur.ac.id" errors={state.fieldErrors?.email} onChange={setEmail} />
          {isCampusEmail(email) && (
            <p className="mt-1.5 text-[11px] font-bold text-emerald-700">✓ Email kampus terdeteksi — lencana terverifikasi aktif setelah email dikonfirmasi.</p>
          )}
        </div>
        <Field label="Nomor WhatsApp aktif" name="phone" type="tel" autoComplete="tel" placeholder="08xx-xxxx-xxxx" errors={state.fieldErrors?.phone} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="Minimal 8 karakter, huruf & angka" errors={state.fieldErrors?.password} />
        <Field label="Konfirmasi Password" name="confirm_password" type="password" autoComplete="new-password" placeholder="Ulangi password" errors={state.fieldErrors?.confirm_password} />
        {state.error && <Alert kind="error">{state.error}</Alert>}
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Dengan mendaftar, Anda menyetujui <Link prefetch={true} href="/kebijakan-privasi" className="font-bold text-cyanBrand-dark hover:underline">Kebijakan Privasi</Link> SIKERANG.
        </p>
        <SubmitButton pending={pending}>{pending ? 'Mendaftarkan…' : 'Daftar'}</SubmitButton>
      </form>
      <p className="text-xs text-center text-slate-600">
        Sudah punya akun? <Link prefetch={true} href={loginHref} className="font-extrabold text-cyanBrand-dark hover:underline">Masuk</Link>
      </p>
    </div>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotPasswordAction, initial);
  return (
    <div className="bg-white rounded-2xl border border-cardBorder p-6 sm:p-7 space-y-5 shadow-sm">
      <div className="text-center">
        <h1 className="text-[24px] font-extrabold text-slate-900 tracking-tight">Lupa Password</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Masukkan email akun Anda. Kami kirim tautan untuk mengatur ulang password.</p>
      </div>
      {state.ok ? (
        <Alert kind="success">{state.message}</Alert>
      ) : (
        <form action={action} className="space-y-4" noValidate>
          <Field label="Email" name="email" type="email" autoComplete="email" errors={state.fieldErrors?.email} />
          {state.error && <Alert kind="error">{state.error}</Alert>}
          <SubmitButton pending={pending}>{pending ? 'Mengirim…' : 'Kirim Tautan Reset'}</SubmitButton>
        </form>
      )}
      <p className="text-xs text-center"><Link prefetch={true} href="/login" className="font-extrabold text-cyanBrand-dark hover:underline">Kembali ke Masuk</Link></p>
    </div>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(resetPasswordAction, initial);
  return (
    <div className="bg-white rounded-2xl border border-cardBorder p-6 sm:p-7 space-y-5 shadow-sm">
      <div>
        <h1 className="text-[24px] font-extrabold text-slate-900 tracking-tight">Atur Password Baru</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Buat password baru untuk akun SIKERANG Anda.</p>
      </div>
      <form action={action} className="space-y-4" noValidate>
        <Field label="Password baru" name="password" type="password" autoComplete="new-password" errors={state.fieldErrors?.password} />
        <Field label="Konfirmasi password" name="confirm_password" type="password" autoComplete="new-password" errors={state.fieldErrors?.confirm_password} />
        {state.error && <Alert kind="error">{state.error}</Alert>}
        <SubmitButton pending={pending}>{pending ? 'Menyimpan…' : 'Simpan Password Baru'}</SubmitButton>
      </form>
    </div>
  );
}
