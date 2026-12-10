import Link from 'next/link';
import { MessageSquare } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { getUserId } from '@/lib/data';
import { formatDateShort } from '@/lib/format';

export const metadata = { title: 'Pesan' };

interface ConvRow {
  id: string;
  last_message_at: string;
  reporter_id: string;
  item: { title: string } | null;
  reporter: { full_name: string } | null;
  inquirer: { full_name: string } | null;
}

export default async function ChatListPage() {
  const uid = await getUserId();
  const supabase = await createClient();
  const { data } = await supabase
    .from('conversations')
    .select('id, last_message_at, reporter_id, item:items!item_id(title), reporter:profiles!reporter_id(full_name), inquirer:profiles!inquirer_id(full_name)')
    .or(`reporter_id.eq.${uid},inquirer_id.eq.${uid}`)
    .order('last_message_at', { ascending: false })
    .limit(50);
  const rows = (data ?? []) as unknown as ConvRow[];

  return (
    <main className="app-view flex-1 w-full max-w-[820px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 space-y-5">
      <div>
        <h1 className="text-[26px] font-extrabold text-slate-900 tracking-tight">Pesan</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">Percakapan dengan pelapor atau pengaju klaim.</p>
      </div>
      {rows.length === 0 ? (
        <div className="bg-white rounded-2xl border border-cardBorder p-10 text-center text-sm text-slate-500">
          Belum ada percakapan. Buka detail barang lalu pilih “Hubungi Pelapor via Chat”.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {rows.map((c) => {
            const other = c.reporter_id === uid ? c.inquirer?.full_name : c.reporter?.full_name;
            return (
              <li key={c.id}>
                <Link prefetch={true} href={`/chat/${c.id}`} className="bg-white hover:border-cyanBrand/60 rounded-2xl border border-cardBorder p-4 flex items-center gap-3 transition-all cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-cyanBrand-soft text-cyanBrand-dark flex items-center justify-center shrink-0"><MessageSquare className="w-4 h-4" /></div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-extrabold text-slate-900 truncate">{other ?? 'Pengguna'}</p>
                    <p className="text-[11px] text-slate-600 truncate">{c.item?.title ?? 'Laporan'}</p>
                  </div>
                  <span className="text-[11px] text-slate-500 shrink-0">{formatDateShort(c.last_message_at)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
