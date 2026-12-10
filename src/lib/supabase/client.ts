import { createBrowserClient } from '@supabase/ssr';

/**
 * Supabase untuk komponen client (browser).
 * Jika pengguna TIDAK mencentang "Ingat sesi saya" (cookie sk_remember=0),
 * cookie sesi dibuat sebagai cookie sesi-browser (hilang saat browser ditutup).
 */
export function createClient() {
  const sessionOnly = typeof document !== 'undefined' && /(?:^|;\s*)sk_remember=0/.test(document.cookie);
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    sessionOnly ? { cookieOptions: { maxAge: undefined as unknown as number } } : undefined,
  );
}
