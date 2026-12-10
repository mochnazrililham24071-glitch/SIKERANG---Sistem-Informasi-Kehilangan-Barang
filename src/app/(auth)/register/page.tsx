import { RegisterForm } from '@/components/auth-forms';
import { safeRedirect } from '@/lib/format';

export const metadata = { title: 'Daftar' };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const sp = await searchParams;
  return <RegisterForm redirect={safeRedirect(sp.redirect)} />;
}
