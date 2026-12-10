import { createServerClient, type SetAllCookies } from '@supabase/ssr';
import { cookies } from 'next/headers';

/** Supabase untuk Server Components, Server Actions & Route Handlers. */
export async function createClient(opts?: { sessionOnly?: boolean }) {
  const cookieStore = await cookies();
  const sessionOnly = opts?.sessionOnly ?? cookieStore.get('sk_remember')?.value === '0';

  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: Parameters<SetAllCookies>[0]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            const opts = sessionOnly && name.startsWith('sb-') ? { ...options, maxAge: undefined, expires: undefined } : options;
            cookieStore.set(name, value, opts);
          });
        } catch {
          // Dipanggil dari Server Component (read-only) — aman diabaikan, middleware yang me-refresh sesi.
        }
      },
    },
  });
}
