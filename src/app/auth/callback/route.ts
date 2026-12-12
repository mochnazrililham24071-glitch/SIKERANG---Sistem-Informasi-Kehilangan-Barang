import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';
import { safeRedirect } from '@/lib/format';
import { isCampusEmail } from '@/lib/constants';

/** Tujuan tautan email (konfirmasi, reset password) & OAuth Google. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = safeRedirect(searchParams.get('next'), '/');
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;

  const supabase = await createClient();
  let ok = false;

  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ type, token_hash: tokenHash })).error;
  }

  if (ok) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email || !isCampusEmail(user.email)) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/login?error=campus-only`);
    }
    return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/login?error=callback`);
}
