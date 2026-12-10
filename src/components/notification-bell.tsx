'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useToast, useUser } from './providers';
import type { NotificationRow } from '@/lib/types';

export function NotificationBell() {
  const user = useUser();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<NotificationRow[]>([]);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
    let active = true;

    supabase
      .from('notifications')
      .select('id, user_id, type, title, body, link, is_read, created_at')
      .order('created_at', { ascending: false })
      .limit(15)
      .then(({ data }) => active && setRows((data ?? []) as NotificationRow[]));

    const channel = supabase
      .channel(`notif:${user.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, (payload) => {
        const n = payload.new as NotificationRow;
        setRows((prev) => [n, ...prev].slice(0, 15));
        toast(n.title);
      })
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [user, toast]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !wrapRef.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const unread = rows.filter((r) => !r.is_read).length;

  const openItem = useCallback(
    async (n: NotificationRow) => {
      setOpen(false);
      if (!n.is_read) {
        setRows((prev) => prev.map((r) => (r.id === n.id ? { ...r, is_read: true } : r)));
        await createClient().from('notifications').update({ is_read: true }).eq('id', n.id);
      }
      if (n.link) router.push(n.link);
    },
    [router],
  );

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => (user ? setOpen((o) => !o) : router.push('/login?redirect=/'))}
        className="relative p-2 rounded-full hover:bg-slate-200/70 text-slate-700 transition-colors cursor-pointer"
        aria-label="Notifikasi"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-coralBrand-orange text-white text-[9px] font-extrabold flex items-center justify-center tabular-nums">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-[min(88vw,340px)] bg-white rounded-2xl border border-cardBorder shadow-lg z-40 overflow-hidden">
          <div className="px-4 py-2.5 bg-cyanBrand-header text-navySidebar text-xs font-extrabold">Notifikasi</div>
          {rows.length === 0 ? (
            <p className="p-5 text-center text-xs text-slate-500">Tidak ada notifikasi baru saat ini</p>
          ) : (
            <ul className="max-h-[360px] overflow-y-auto divide-y divide-slate-200">
              {rows.map((n) => (
                <li key={n.id}>
                  <button type="button" onClick={() => openItem(n)} className="w-full text-left px-4 py-3 hover:bg-slate-50 cursor-pointer flex gap-2.5">
                    <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${n.is_read ? 'bg-slate-300' : 'bg-coralBrand-orange'}`} />
                    <span className="min-w-0">
                      <span className="block text-xs font-extrabold text-slate-900">{n.title}</span>
                      {n.body && <span className="block text-[11px] text-slate-600 mt-0.5 line-clamp-2">{n.body}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
