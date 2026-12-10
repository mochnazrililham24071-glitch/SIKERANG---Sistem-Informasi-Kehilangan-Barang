'use server';

import { createClient } from '@/lib/supabase/server';
import { uuidSchema } from '@/lib/validators';

export async function startConversationAction(itemId: string): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  if (!uuidSchema.safeParse(itemId).success) return { ok: false, error: 'Laporan tidak valid.' };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Silakan masuk terlebih dahulu.' };

  const { data, error } = await supabase.rpc('start_conversation', { p_item_id: itemId });
  if (error || !data) return { ok: false, error: error?.message || 'Percakapan gagal dibuat.' };
  return { ok: true, id: data as string };
}
