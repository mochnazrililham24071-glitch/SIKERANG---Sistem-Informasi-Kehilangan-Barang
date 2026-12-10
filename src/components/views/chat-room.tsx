'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatTimeHM } from '@/lib/format';
import { messageSchema } from '@/lib/validators';
import type { MessageRow } from '@/lib/types';
import { useToast, useUser } from '../providers';

export function ChatRoom({ conversationId, itemId, itemTitle, otherName, initial }: {
  conversationId: string; itemId: string; itemTitle: string; otherName: string; initial: MessageRow[];
}) {
  const user = useUser();
  const toast = useToast();
  const [messages, setMessages] = useState<MessageRow[]>(initial);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();

    const markRead = () =>
      supabase.from('messages').update({ is_read: true }).eq('conversation_id', conversationId).neq('sender_id', user.id).eq('is_read', false).then(() => {});
    markRead();

    // Supabase Realtime: pesan baru dari lawan bicara muncul seketika
    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` }, (payload) => {
        const m = payload.new as MessageRow;
        setMessages((prev) => (prev.some((p) => p.id === m.id) ? prev : [...prev, m]));
        if (m.sender_id !== user.id) markRead();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, user]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const parsed = messageSchema.safeParse(text);
    if (!parsed.success) return;
    setSending(true);
    const { data, error } = await createClient()
      .from('messages')
      .insert({ conversation_id: conversationId, sender_id: user.id, body: parsed.data })
      .select('id, conversation_id, sender_id, body, is_read, created_at')
      .single();
    setSending(false);
    if (error || !data) return toast('Pesan gagal terkirim. Coba lagi.');
    setMessages((prev) => (prev.some((p) => p.id === data.id) ? prev : [...prev, data as MessageRow]));
    setText('');
  }

  return (
    <main className="app-view flex-1 w-full max-w-[820px] mx-auto px-5 sm:px-8 py-6 pb-32 lg:pb-10 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Link prefetch={true} href="/chat" aria-label="Kembali" className="p-2 rounded-full bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 cursor-pointer"><ArrowLeft className="w-4 h-4" /></Link>
        <div className="min-w-0">
          <h1 className="text-lg font-extrabold text-slate-900 truncate">{otherName}</h1>
          <Link prefetch={true} href={`/katalog/${itemId}`} className="text-[11px] font-bold text-cyanBrand-dark hover:underline truncate block">{itemTitle}</Link>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-cardBorder p-4 h-[56vh] overflow-y-auto space-y-2.5" aria-live="polite">
        {messages.length === 0 && <p className="text-center text-xs text-slate-500 py-8">Mulai percakapan. Jangan bagikan data pribadi yang tidak perlu.</p>}
        {messages.map((m) => {
          const mine = m.sender_id === user?.id;
          return (
            <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-xs sm:text-sm ${mine ? 'bg-cyanBrand text-white rounded-br-md' : 'bg-slate-100 text-slate-900 rounded-bl-md'}`}>
                <p className="whitespace-pre-wrap break-words">{m.body}</p>
                <p className={`text-[10px] mt-0.5 tabular-nums ${mine ? 'text-white/75' : 'text-slate-500'}`}>{formatTimeHM(m.created_at)}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={send} className="flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
          rows={1}
          maxLength={2000}
          placeholder="Tulis pesan…"
          aria-label="Tulis pesan"
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyanBrand resize-none"
        />
        <button type="submit" disabled={sending || !text.trim()} aria-label="Kirim" className="w-11 h-11 rounded-xl bg-cyanBrand hover:bg-cyanBrand-dark disabled:opacity-50 text-white flex items-center justify-center cursor-pointer shrink-0">
          <Send className="w-4 h-4" />
        </button>
      </form>
    </main>
  );
}
