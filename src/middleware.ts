import { createServerClient, type SetAllCookies } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { CHECKED_HEADER, UID_HEADER } from '@/lib/auth-headers';

// Halaman yang butuh login. Beranda, Katalog, detail barang & Peta tetap publik (mode baca).
const PROTECTED_PREFIXES = ['/laporkan', '/aktivitas', '/profil', '/chat', '/admin'];
const AUTH_PAGES = ['/login', '/register'];

// Dengan header internal (lib/auth-headers.ts) layout/halaman tidak perlu memanggil Supabase Auth lagi
// → perpindahan tab jauh lebih cepat.

type CookieToSet = { name: string; value: string; options?: Record<string, unknown> };

export async function middleware(request: NextRequest) {
  const sessionOnly = request.cookies.get('sk_remember')?.value === '0';

  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete(UID_HEADER);
  requestHeaders.delete(CHECKED_HEADER);

  let pendingCookies: CookieToSet[] = [];

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Parameters<SetAllCookies>[0]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        requestHeaders.set('cookie', request.headers.get('cookie') ?? ''); // token hasil refresh ikut terbaca server components
        pendingCookies = cookiesToSet as CookieToSet[];
      },
    },
  });

  const withCookies = (res: NextResponse) => {
    pendingCookies.forEach(({ name, value, options }) => {
      const opts = sessionOnly && name.startsWith('sb-') ? { ...options, maxAge: undefined, expires: undefined } : options;
      res.cookies.set(name, value, opts as never);
    });
    return res;
  };

  // Tamu (tanpa cookie sesi Supabase) tidak perlu perjalanan jaringan ke Supabase Auth sama sekali.
  const hasAuthCookie = request.cookies.getAll().some((c) => /^sb-.+-auth-token/.test(c.name));
  let userId: string | null = null;
  if (hasAuthCookie) {
    // getUser() memvalidasi token ke server Supabase (bukan sekadar membaca cookie) & me-refresh sesi.
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userId = user?.id ?? null;
  }

  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + '/'));

  if (!userId && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.search = '';
    url.searchParams.set('redirect', pathname + search);
    return withCookies(NextResponse.redirect(url));
  }

  if (userId && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    const target = request.nextUrl.searchParams.get('redirect');
    const safe = target && target.startsWith('/') && !target.startsWith('//') ? target : '/';
    url.pathname = safe.split('?')[0];
    url.search = safe.includes('?') ? '?' + safe.split('?').slice(1).join('?') : '';
    return withCookies(NextResponse.redirect(url));
  }

  requestHeaders.set(CHECKED_HEADER, '1');
  if (userId) requestHeaders.set(UID_HEADER, userId);
  return withCookies(NextResponse.next({ request: { headers: requestHeaders } }));
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|sw.js|swe-worker.*|workbox-.*|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|js|json|webmanifest)$).*)'],
};
