import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/data';
import { ChatRoom } from '@/components/views/chat-room';
import { uuidSchema } from '@/lib/validators';
import type { MessageRow } from '@/lib/types';

export const metadata = { title: 'Chat' };

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) notFound();

  const user = await getCurrentUser();
  if (!user) notFound();

  const supabase = await createClient();
  const { data: conv } = await supabase
    .from('conversations')
    .select('id, item_id, reporter_id, inquirer_id, item:items!item_id(title), reporter:profiles!reporter_id(full_name), inquirer:profiles!inquirer_id(full_name)')
    .eq('id', id)
    .maybeSingle();
  if (!conv) notFound(); // RLS: bukan peserta → tidak terlihat

  const c = conv as unknown as {
    id: string; item_id: string; reporter_id: string; inquirer_id: string;
    item: { title: string } | null; reporter: { full_name: string } | null; inquirer: { full_name: string } | null;
  };

  const { data: msgs } = await supabase
    .from('messages')
    .select('id, conversation_id, sender_id, body, is_read, created_at')
    .eq('conversation_id', id)
    .order('created_at', { ascending: true })
    .limit(300);

  const otherName = (c.reporter_id === user.id ? c.inquirer?.full_name : c.reporter?.full_name) ?? 'Pengguna';

  return <ChatRoom conversationId={c.id} itemId={c.item_id} itemTitle={c.item?.title ?? 'Laporan'} otherName={otherName} initial={(msgs ?? []) as MessageRow[]} />;
}
