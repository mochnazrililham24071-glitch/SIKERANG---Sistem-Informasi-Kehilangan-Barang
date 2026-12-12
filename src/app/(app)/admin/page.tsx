import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { isAdminEmail } from '@/lib/constants';
import { AdminView } from '@/components/views/admin-view';

export const metadata = { title: 'Panel Admin' };

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user?.email || !isAdminEmail(user.email)) redirect('/');

  const admin = createAdminClient();
  const [{ data: reports }, { data: vouchers }, { data: users }] = await Promise.all([
    admin.from('items').select('id, title, type, status, campus, building_zone, created_at, reporter:profiles!reporter_id(full_name)').order('created_at', { ascending: false }).limit(200),
    admin.from('vouchers').select('id, code, status, created_at, owner:profiles!user_id(full_name)').order('created_at', { ascending: false }).limit(200),
    admin.from('profiles').select('id, full_name, email, nim_nip, points, is_verified_campus').order('created_at', { ascending: false }).limit(500),
  ]);

  return <AdminView
    reports={(reports ?? []).map((r: any) => ({ ...r, reporter: r.reporter?.full_name || 'Pengguna' }))}
    vouchers={(vouchers ?? []).map((v: any) => ({ ...v, owner: v.owner?.full_name || 'Pengguna' }))}
    users={(users ?? []) as any[]}
  />;
}
