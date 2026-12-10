'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { findBuilding } from '@/lib/constants';
import { itemSchema, uuidSchema } from '@/lib/validators';

type Result = { ok: true; id?: string } | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> };

export async function createItemAction(input: unknown): Promise<Result> {
  const parsed = itemSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Periksa kembali isian laporan Anda.', fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const d = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: 'Silakan masuk terlebih dahulu.' };

  // Pin dihitung ulang di server dari gedung terpilih (klien tidak bisa memalsukan koordinat)
  const building = findBuilding(d.campus, d.building_zone);
  if (!building) return { ok: false, error: 'Gedung / zona tidak valid.' };

  // Foto harus berasal dari bucket kita & folder milik pengguna sendiri
  if (d.photo_url) {
    const prefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/barang-photos/${user.id}/`;
    if (!d.photo_url.startsWith(prefix)) return { ok: false, error: 'Foto tidak valid. Unggah ulang foto barang.' };
  }

  const { data, error } = await supabase
    .from('items')
    .insert({
      reporter_id: user.id,
      title: d.title,
      type: d.type,
      category: d.category,
      campus: d.campus,
      building_zone: d.building_zone,
      room_detail: d.room_detail || null,
      incident_time: new Date(d.incident_time).toISOString(),
      public_description: d.public_description,
      public_characteristic: d.public_characteristic || null,
      secret_hint: d.secret_hint || '',
      photo_url: d.photo_url || null,
      pin_x: building.pinX,
      pin_y: building.pinY,
    })
    .select('id')
    .single();

  if (error || !data) {
    console.error('createItem error:', error?.message);
    return { ok: false, error: 'Laporan gagal disimpan. Silakan coba lagi.' };
  }

  revalidatePath('/', 'layout');
  return { ok: true, id: data.id };
}

export async function deleteItemAction(itemId: string): Promise<Result> {
  if (!uuidSchema.safeParse(itemId).success) return { ok: false, error: 'Laporan tidak valid.' };
  const supabase = await createClient();
  const { error } = await supabase.from('items').delete().eq('id', itemId); // RLS: hanya pelapor & belum SELESAI
  if (error) return { ok: false, error: 'Laporan tidak dapat dihapus.' };
  revalidatePath('/', 'layout');
  return { ok: true };
}
