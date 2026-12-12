import { LoginForm } from '@/components/auth-forms';
import { safeRedirect } from '@/lib/format';

export const metadata = { title: 'Masuk' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string; error?: string }> }) {
  const sp = await searchParams;
  const notice = sp.error === 'campus-only'
    ? 'Aplikasi hanya menerima email @mhs.uingusdur.ac.id atau @uingusdur.ac.id.'
    : sp.error ? 'Masuk gagal atau tautan sudah kedaluwarsa. Silakan coba lagi.' : undefined;
  return <LoginForm redirect={safeRedirect(sp.redirect)} notice={notice} />;
}
